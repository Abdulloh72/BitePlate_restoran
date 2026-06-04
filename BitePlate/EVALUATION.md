# Technical Evaluation (Task 3c)

## Design Pattern Fit and Alternatives
The three patterns implemented—Command, Singleton, and Strategy—were excellent fits for their respective domains in BitePlate.
- **Command Pattern (Kitchen Queue):** Encapsulating kitchen actions (`PrepareOrderCommand`, `CancelOrderCommand`) allowed for a robust queue and undo/redo functionality. *Alternative:* The State pattern was considered for tracking order status, but it wouldn't easily support the "undo" requirement for kitchen mistakes.
- **Singleton Pattern (Order History Log):** Ensuring a single point of truth for order history is critical for consistent analytics. *Alternative:* A static class could have been used, but Singleton allows for interface implementation and lazy initialization if needed.
- **Strategy Pattern (Pricing/Discount Engine):** This pattern perfectly handled swapping pricing algorithms at runtime (Happy Hour vs Loyalty). *Alternative:* Decorator was considered, but Strategy is better for wholesale algorithm changes rather than additive properties.

## Singleton Trade-offs
While the Singleton pattern guarantees a single `OrderHistoryLog` instance, it introduces trade-offs:
1. **Testability:** Singletons carry global state across unit tests. If one test adds an order to the log, subsequent tests might fail because the log is not empty. This requires explicit reset mechanisms for testing.
2. **Concurrency:** Node.js is single-threaded but uses asynchronous event loops. While true multithreaded race conditions on an array are avoided, logical race conditions can still occur if async database calls are introduced to the Singleton without proper transaction locks.

## Scaling to 50 Restaurants
If BitePlate scaled to 50 restaurants sharing a central database:
1. The **Singleton Order History Log** would need to be replaced or modified. A single in-memory array would not suffice. Instead, the Singleton would act as a Database Connection Pool or Data Access Object (DAO) that interfaces with a distributed database (e.g. MongoDB or PostgreSQL).
2. The **Kitchen Queue** would need a distributed message broker (like RabbitMQ or Redis) to handle cross-network command dispatching, rather than a local array.
3. The **Strategy Pattern** for pricing might need to fetch rules dynamically from a centralized configuration server rather than hardcoding them into the application logic, allowing head office to update global pricing models in real-time.
