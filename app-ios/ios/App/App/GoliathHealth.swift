import Foundation
import Capacitor
import HealthKit

// Writes finished workouts and body measurements to Apple Health.
// Goliath only writes; it never reads anything from Health.
@objc(GoliathHealthPlugin)
public class GoliathHealthPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "GoliathHealthPlugin"
    public let jsName = "GoliathHealth"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "authorize", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "saveWorkout", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "saveQuantity", returnType: CAPPluginReturnPromise)
    ]

    private let health = HKHealthStore()
    private let quantities: [String: (HKQuantityTypeIdentifier, HKUnit)] = [
        "bodyMass": (.bodyMass, HKUnit.gramUnit(with: .kilo)),
        "bodyFatPercentage": (.bodyFatPercentage, HKUnit.percent()),
        "waistCircumference": (.waistCircumference, HKUnit.meterUnit(with: .centi))
    ]

    private func shareTypes() -> Set<HKSampleType> {
        var set: Set<HKSampleType> = [HKObjectType.workoutType()]
        for (_, pair) in quantities {
            if let t = HKObjectType.quantityType(forIdentifier: pair.0) { set.insert(t) }
        }
        return set
    }

    private func date(_ s: String?) -> Date? {
        guard let s = s else { return nil }
        let f = ISO8601DateFormatter()
        f.formatOptions = [.withInternetDateTime, .withFractionalSeconds]
        if let d = f.date(from: s) { return d }
        f.formatOptions = [.withInternetDateTime]
        return f.date(from: s)
    }

    @objc func authorize(_ call: CAPPluginCall) {
        guard HKHealthStore.isHealthDataAvailable() else {
            call.resolve(["granted": false])
            return
        }
        health.requestAuthorization(toShare: shareTypes(), read: nil) { ok, _ in
            call.resolve(["granted": ok])
        }
    }

    @objc func saveWorkout(_ call: CAPPluginCall) {
        guard let start = date(call.getString("start")), let end = date(call.getString("end")), end > start else {
            call.reject("Start and end dates are required")
            return
        }
        let config = HKWorkoutConfiguration()
        config.activityType = .traditionalStrengthTraining
        config.locationType = .indoor
        let builder = HKWorkoutBuilder(healthStore: health, configuration: config, device: .local())
        builder.beginCollection(withStart: start) { ok, err in
            guard ok else {
                call.reject(err?.localizedDescription ?? "Could not start the workout")
                return
            }
            var meta: [String: Any] = [HKMetadataKeyWorkoutBrandName: "Goliath"]
            if let title = call.getString("title"), !title.isEmpty { meta["GoliathWorkout"] = title }
            builder.addMetadata(meta) { _, _ in
                builder.endCollection(withEnd: end) { ok2, err2 in
                    guard ok2 else {
                        call.reject(err2?.localizedDescription ?? "Could not end the workout")
                        return
                    }
                    builder.finishWorkout { workout, err3 in
                        if workout != nil { call.resolve() } else { call.reject(err3?.localizedDescription ?? "Could not save the workout") }
                    }
                }
            }
        }
    }

    @objc func saveQuantity(_ call: CAPPluginCall) {
        guard let key = call.getString("type"), let pair = quantities[key], let value = call.getDouble("value"),
              let type = HKObjectType.quantityType(forIdentifier: pair.0) else {
            call.reject("Unknown measurement")
            return
        }
        let at = date(call.getString("date")) ?? Date()
        let sample = HKQuantitySample(type: type, quantity: HKQuantity(unit: pair.1, doubleValue: value), start: at, end: at)
        health.save(sample) { ok, err in
            if ok { call.resolve() } else { call.reject(err?.localizedDescription ?? "Could not save") }
        }
    }
}

// The app's web view, with Goliath's own native plugin registered.
class GoliathBridgeViewController: CAPBridgeViewController {
    override open func capacitorDidLoad() {
        bridge?.registerPluginInstance(GoliathHealthPlugin())
    }
}
