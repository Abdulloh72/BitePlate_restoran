Observer Pattern mapping notes

- `Order` is the ConcreteSubject: it keeps a list of observers and calls `notify()` when status changes.
- `WaiterNotifier`: observer that triggers waiter actions (mapped to waiter notification logic in `routes`/`staff`).
- `ManagerDashboard`: observer used to collect order stats for managers.
- `KitchenDisplay`: observer that shows incoming orders to kitchen staff (mapped to `KitchenQueue`/displays).

These map to BitePlate components so UI or system services receive updates without tight coupling.
