Code-to-Diagram (Strategy.js)

PlantUML derived class diagram:

```puml
@startuml
title Derived from src/patterns/Strategy.js
interface PricingStrategy {
  + calculateTotal(order): number
}
class StandardPricing
class HappyHourPricing
class LoyaltyCardPricing
PricingStrategy <|.. StandardPricing
PricingStrategy <|.. HappyHourPricing
PricingStrategy <|.. LoyaltyCardPricing
class Beverage
StandardPricing ..> Beverage : may reference
LoyaltyCardPricing ..> Beverage : finds drink
@enduml
```

Explanatory paragraph (160 words):

The supplied `Strategy.js` implements a classic Strategy pattern for pricing. I modelled `PricingStrategy` as an interface with a single method `calculateTotal(order)`, and three concrete strategies: `StandardPricing`, `HappyHourPricing`, and `LoyaltyCardPricing`. From the code, `StandardPricing` and `HappyHourPricing` perform straightforward computations over `order.items`, so they are simple implementations of the strategy interface. `LoyaltyCardPricing` additionally searches for an item that is an instance of `Beverage` and adjusts the total (free first drink + 10% discount), which indicates a dependency from that strategy to `Beverage` — modelled as a dependency arrow rather than composition. I assumed `Order` is a data holder with an `items` collection of `MenuItem` descendants; the diagram shows `Order` using a `PricingStrategy` (association). No persistent state or factory is present in the snippet, so I did not add extra patterns; I assumed single-responsibility and that selection of the concrete strategy occurs in higher-level logic (e.g., Order creation or a PricingContext), not shown in the snippet.
