Command Pattern mapping notes

- `Command` interface: maps to the abstract Command contract used by kitchen commands.
- `PrepareOrderCommand`: concrete command that wraps an `Order` and delegates preparation to `Chef` (acts as Receiver).
- `KitchenQueue`: invoker that stores and processes `Command` objects (the kitchen job queue).
- `Chef`: receiver implementing the actual `prepare(order)` behavior; mapped to the `Chef` staff subclass.

These classes follow the classic Command participants allowing queueing, undo, and decoupling of requesters from executors.
