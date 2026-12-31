# Interaction requirements

The [STDO 4.0 working contract](STDO_4.md) applies now across the requirements below. The proposal status below concerns the interaction requirements.

These requirements decompose the [Product](../PRODUCT.md) under the [intent](../INTENT.md). They are proposed for owner review. Active identifies an obligation in the proposal. The [goals](../GOALS.md) bound the first demonstration. Design, implementation and acceptance each need their own evidence.

Start with the [seven canvas user flows](CANVAS_FLOWS.md) to identify what people need from the canvas and navigation before specifying the details.

| Task | Deciding requirements | What a person can check |
|---|---|---|
| Define categories and models | [World Builder](MODELS.md) | Which structure was inferred from evidence or specified directly, what remains uncertain and who owns each model |
| Compose peer models | [Composition and hierarchy](COMPOSITION.md) | Which operations are shared, when a higher level adds behaviour and how a composition becomes reusable |
| Assess risk | [Exposure and response](COMPOSITION.md#req-risk-001-assess-and-reassess-exposure) | Which commitments are exposed and what risk remains after a response |
| Assemble an application in App Builder | [Composition and computation](APPLICATION.md) | How operations connect, which blueprints and parts realise them and where each constraint applies |
| Account for added work | [Concern overlays](APPLICATION.md#concern-overlays) | Which rule requires each control and what new obligations it creates |
| Experiment and build | [Runs and handoff](DELIVERY.md) | What a role could know in Play, which work waits or fails, how it recovers and exactly what a build will use |
| Save, resume and share | [Who remembers what](DELIVERY.md#who-remembers-what) | What travels with the project, what stays personal, what expires and how to forget a place |
| Use either surface | [Interaction guarantees](UX.md) | Every change has a lawful action, a visible result and a way to recover |
| Walk the example | [Trade scenarios](TRADE.md) | Expected intermediate values, failed cases, alternatives and decision boundaries |
| Challenge the scope | [Risk and ambiguity register](DECISIONS.md) | Each issue, what could fail, who decides and what would demonstrate that the response works |
| Test transfer to other domains | [Industry use cases](USE_CASES.md) | What can fail when several organisations or contracts depend on the same facts |

[Domain measures](MODELS.md#req-model-005-keep-domain-measures-in-peer-models) belong to the model revisions that define them. Pricing is one such feature. The [portability cases](USE_CASES.md#one-framework-three-measures) exercise the same two surfaces and runtime with different definitions.

Each model contributes its own algorithms. A business operation defines the desired result. The [computational calculus](../PRODUCT.md#the-computational-calculus) supplies reusable [patterns and algorithms](COMPUTATIONAL_PATTERNS.md) to compose and apply business functions. The execution environment identifies who or what can carry out the work. Rules can constrain or add work at each level.

The classified requirements define the proposed obligations. Each Product build has one register. Keep the ambiguity, risk, treatment and subsequent decision in the same entry even when the interpretation is settled before the treatment is verified. The scenarios exercise those obligations. Their numbers, roles and policies apply only to the named cases. A required behaviour can be part of the intended Product even when its full demonstration is outside the first delivery.

The proposed [canvas skins](../PRODUCT.md#skins-for-the-infinite-canvas), [layers of realisation](../PRODUCT.md#layers-of-realisation) and [Play from reality](../PRODUCT.md#play-from-reality) need design, interaction review and fresh tests. The [first-round coverage](../../build_tenants/main/design/COVERAGE.md#requirements) traces 30 requirement identifiers and 15 interaction cases. Reusing an identifier supplies no evidence for its added obligations.
