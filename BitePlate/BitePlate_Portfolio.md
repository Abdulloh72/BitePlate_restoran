# BitePlate Smart Restaurant Management System (SRMS) - Portfolio

## Task 1 — OOP & Design Patterns Report

### Section 1a — OOP Paradigm Characteristics
**Encapsulation**
Encapsulation binds data and the methods that manipulate it into a single unit, hiding the internal state from the outside. In BitePlate, `Table` encapsulates its `status` and `table_number`. Changes to status are done via methods like `seat_customer()` instead of directly altering the variable, protecting the internal logic.

**Polymorphism**
Polymorphism allows objects of different classes to be treated as objects of a common superclass. In BitePlate, the `Order` class holds a list of `MenuItem` objects. When calculating the bill, the system can iterate through the list calling `item.price` without knowing if the item is a `Starter`, `MainCourse`, or `Dessert`.

**Inheritance**
Inheritance enables a new class to take on the properties and methods of an existing class. The `MenuItem` class provides the base attributes `name` and `price`. `Starter`, `MainCourse`, and `Beverage` inherit from `MenuItem`, allowing specialized behavior to be added while sharing the base logic.

**Abstraction**
Abstraction hides complex implementation details and exposes only essential features. The `Command` interface acts as an abstraction for kitchen queue operations. The queue doesn't need to know how an order is prepared; it just calls `execute()` on the command object.

**Constructors and destructors**
Constructors initialize the object state upon creation. In BitePlate, the `Order` class uses the JavaScript `constructor()` method to initialize a new order with a table, staff, timestamp, and an empty item list. While JavaScript relies on Garbage Collection instead of explicit destructors, cleanup methods (e.g., `closeConnection()`) serve a similar purpose to release resources like database connections when the restaurant session ends.

**Generics and containers**
Containers hold collections of objects. In BitePlate, a typed list (or generic list in languages like Java/C#) is used to hold `MenuItem` objects within an `Order`. This ensures that only valid menu items are added to the order.

### Section 1b — OOP Class Relationships
- **Generalisation / Inheritance:** `MenuItem` -> `Starter`. A `Starter` is a specialized type of `MenuItem`.
- **Realisation:** A class implementing an interface. e.g., `StandardPricing` realizing the `PricingStrategy` interface by providing an implementation for `calculate_total`.
- **Dependency:** `Waiter` depends on `OrderService`. The waiter needs the service to submit the order, but does not own or aggregate it.
- **Aggregation:** A `Table` holding a collection of `Order` objects. The orders belong to the table, but the orders could theoretically exist independently (e.g., in a global order log).
- **Composition:** A `Bill` composed of `BillLineItems`. If the bill is deleted, its line items are destroyed with it.

### Section 1c — Design Pattern Analysis
**Creational - Singleton Pattern**
The Singleton ensures that a class has only one instance and provides a global point of access to it. It suits BitePlate's `OrderHistoryLog`, ensuring that all orders from all terminals are appended to the exact same log, preventing fragmented data.
*Trade-offs:* It introduces global state, making testing harder, but it eliminates the complexity of passing a log reference to every object.

**Structural - Composite Pattern**
The Composite pattern lets clients treat individual objects and compositions of objects uniformly. In BitePlate, a `ComboMeal` can contain multiple `MenuItems`. By having `ComboMeal` implement the same interface as `MenuItem`, the billing system doesn't need to distinguish between a single burger and a full combo meal.
*Trade-offs:* Makes the design more general. It can be hard to restrict the components of a composite.

**Behavioural - Command Pattern**
The Command pattern encapsulates a request as an object, letting you parameterize clients with different requests, queue or log requests, and support undoable operations. This fits the Kitchen Queue perfectly, enabling the head chef to undo accidental order cancellations.
*Trade-offs:* It introduces many small classes (one for each command type), increasing code complexity, but offers exceptional flexibility for undo/redo.

**Distinction: Reusability and OOP Principles**
Design patterns are essentially formalized best practices built upon fundamental OOP principles. **Abstraction** is the core enabler of patterns like **Strategy** and **Command**. By programming to an interface (abstraction) rather than an implementation, patterns decouple the sender of a request from the receiver. For instance, the Strategy pattern leverages **polymorphism**; the billing engine invokes `calculate_total()` on a `PricingStrategy` interface, and polymorphically, the correct calculation runs whether it's `HappyHourPricing` or `StandardPricing`. These principles make design patterns language-agnostic because any language supporting inheritance, abstraction, and polymorphism can implement these elegant, reusable structures.

### Section 1d — Open-Ended Design Questions
**Question A — Allergy Alert System**
I would use the **Observer Pattern**. The `Order` acts as the Subject. When an order with an allergen flag is submitted, it notifies its observers. The `KitchenDisplay`, `WaiterNotifier`, and `ManagerDashboard` act as Observers. This allows new alert recipients to be added by simply registering a new Observer, without altering the core ordering logic.

**Question B — Dynamic Menu Pricing**
The **Strategy Pattern** is ideal. We define a `PricingStrategy` interface with `StandardPricing`, `QuietHourPricing`, and `WeekendPricing` classes. A scheduler can swap the active strategy in the billing system based on the time of day. Adding a new mode only requires writing a new class implementing the strategy interface.

**Question C — Order History Analytics**
The **Singleton Pattern** ensures a unified `OrderHistoryLog`. For traversal, I would use the **Iterator Pattern**. By providing specialized iterators (e.g., `DateRangeIterator`, `TopSellingItemIterator`), the manager's dashboard can query the data sequentially without needing to know the underlying list/database structure.

**Question D — Legacy Kitchen Display System**
I would use the **Adapter Pattern** (often grouped with Facade but distinct in intent). We create a `LegacyDisplayAdapter` that implements our modern system's expected interface but internally translates the calls into the outdated SDK format required by the legacy screen. This bridges the gap without rewriting the display software.

**Question E — Staff Permission System**
The **Proxy Pattern** or **Decorator Pattern** could be used. A `PermissionProxy` intercepts method calls (e.g., `close_bill()`). It checks the logged-in staff member's role against the required permissions. If authorized, it passes the call to the real object; otherwise, it throws an exception. This keeps permission logic decoupled from business logic.

---

## Task 4 — Design Pattern Scenario Investigation

**Scenario A — The Expanding Menu**
*Recommendation:* **Decorator Pattern**
*Justification:* Creating subclasses for every burger combination would lead to class explosion. The Decorator pattern allows dynamic addition of responsibilities to objects at runtime. A base `Burger` class implements `MenuItem`. Decorators like `ExtraCheese`, `Bacon`, and `GlutenFreeBun` also implement `MenuItem` and wrap the base object, adding their specific price to the total. This elegantly handles 200+ combinations without hundreds of subclasses.
*Alternatives:* The Composite pattern could work, but Decorator specifically focuses on extending behavior (adding price/description) transparently.

**Scenario B — The Reservation Reminder Pipeline**
*Recommendation:* **Observer Pattern**
*Justification:* The reservation system (Subject) should not be tightly coupled to the SMS gateway or calendar API. When a booking is confirmed, it simply broadcasts an event. The `SMSNotifier`, `CalendarUpdater`, and `ReminderScheduler` act as Observers. Adding a WhatsApp notifier later is as simple as registering a new Observer.
*Alternatives:* A Mediator could coordinate these, but Observer is perfectly tailored for one-to-many publish-subscribe event pipelines.

**Scenario C — The Franchise Rollout**
*Recommendation:* **Abstract Factory Pattern**
*Justification:* Each franchise needs a related family of menu objects. The `AbstractMenuFactory` defines methods like `create_main()`. The `CoastalFactory` implements this to return a seafood dish, while the `CityFactory` returns a grab-and-go meal. The core system just calls `factory.create_main()`. The franchise owners only need to provide their specific factory implementation.
*Alternatives:* Factory Method could be used, but Abstract Factory is better suited when creating *families* of related objects.

**Scenario D — The End-of-Night Report**
*Recommendation:* **Iterator Pattern**
*Justification:* The report needs to traverse the entire history without exposing its internal representation (list, tree, database). The `OrderHistoryLog` provides an `Iterator`. The reporting logic simply uses `hasNext()` and `next()`. If the storage changes to a NoSQL database tomorrow, only the Iterator implementation changes; the reporting logic remains untouched.
*Alternatives:* Visitor Pattern could perform the calculations, but Iterator is necessary first to abstract the traversal mechanics.

**Scenario E — The Multi-Screen Kitchen**
*Recommendation:* **Chain of Responsibility Pattern** combined with **Command**
*Justification:* When an order item arrives, it passes through a chain of station handlers (Hot -> Cold -> Dessert). Each handler examines the item type; if it matches, it processes it; if not, it passes it to the next handler. This eliminates complex `if/else` routing blocks. For the master view, an Observer can simply watch the incoming stream before it hits the chain.
*Critical Comparison:* We could use the **Mediator Pattern** to act as a central router sending items to screens. However, Chain of Responsibility makes the stations autonomous and easily extensible—adding a "Fryer Station" just involves inserting a new handler into the chain, whereas Mediator would require modifying the central routing logic. Thus, Chain of Responsibility offers better decoupling here.

---

## Task 5 — Reflective Portfolio Journal
Working on the BitePlate Smart Restaurant Management System has been an illuminating journey, bridging the gap between theoretical OOP concepts and real-world software architecture. 

The aspect of this assignment that challenged me most was understanding the nuances between structurally similar design patterns. For instance, determining when to use a Strategy pattern versus a State pattern for the kitchen queue required careful thought. I overcame this by focusing heavily on the *intent* of the pattern rather than its UML structure. Recognizing that Strategy is about swapping algorithms (like pricing) and State is about internal state transitions clarified my decisions.

The design pattern I found most intellectually interesting was the Command Pattern. Implementing it for the Kitchen Queue revealed how elegantly one can encapsulate an action into an object. The ability to push commands onto a stack and pop them off to achieve an "undo" feature felt like solving a complex puzzle with a remarkably simple and robust solution.

Applying these patterns to a real-world scenario fundamentally changed my approach to software design. Abstract exercises often make patterns feel like over-engineering. However, when faced with BitePlate's expanding menu (Scenario A), the Decorator pattern suddenly became the only logical way to avoid class explosion. The restaurant context proved that design patterns are not just academic exercises, but practical tools for survival in scalable software.

I did genuinely struggle with Scenario E (The Multi-Screen Kitchen). Initially, I leaned towards the Mediator pattern for central routing. However, after drawing out the flow, I realized that a Chain of Responsibility would make adding new kitchen stations much smoother without modifying a central router. This process highlighted that my understanding is evolving from just knowing the patterns to critically comparing their long-term maintenance impacts.

If I had another week, I would enhance my code implementation by building a simple graphical user interface (GUI) or a web API using Flask/FastAPI to truly demonstrate the Decoupling. I would also write comprehensive unit tests to further explore the testability trade-offs of the Singleton pattern I evaluated.
