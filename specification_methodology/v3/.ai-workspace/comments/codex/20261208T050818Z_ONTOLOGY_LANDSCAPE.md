# Ontology products compared by purpose

What decision or action is the ontology meant to make possible, for whom, and how would they recognize success? The twelve projects on the landscape and the two capture methodologies give different answers.

## Scores out of five

How well does each approach help a team capture domain meaning, justify it, and put it to its intended use? Six principles carry equal weight. Overall is their arithmetic mean, rounded to one decimal. Equal totals share a place.

| Product or method | Purpose | Overall | Capture | Meaning | Trace | Check | Reuse | Delivery |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Markov-object capture | Test whether object identity survives change | **4.2** | 5 | 3 | 5 | 5 | 3 | 4 |
| STDO World Model | Compose evidence-backed domain accounts | **4.2** | 5 | 4 | 5 | 3 | 4 | 4 |
| LinkML | Reuse one schema across tools | **4.0** | 3 | 4 | 2 | 5 | 5 | 5 |
| Google Knowledge Catalog | Find the right governed data and context | **3.8** | 4 | 3 | 4 | 4 | 3 | 5 |
| Google OKF v0.3 | Exchange knowledge and trust signals | **3.8** | 4 | 2 | 5 | 3 | 5 | 4 |
| W3C OWL 2 | Infer what follows from axioms | **3.8** | 1 | 5 | 2 | 5 | 5 | 5 |
| AWS Context | Retrieve grounded enterprise context | **3.7** | 4 | 4 | 4 | 3 | 3 | 4 |
| Databricks Genie Ontology | Reuse an organization’s analytical know-how | **3.7** | 4 | 4 | 4 | 3 | 2 | 5 |
| Neo4j Ontology Graph Spec | Share a property graph’s domain model | **3.7** | 2 | 4 | 3 | 4 | 5 | 4 |
| Palantir Ontology | Take governed operational action | **3.7** | 3 | 4 | 4 | 4 | 2 | 5 |
| SHACL | Decide whether RDF data conforms | **3.7** | 1 | 4 | 2 | 5 | 5 | 5 |
| Snowflake Business Ontology | Govern the approved business definition | **3.3** | 4 | 3 | 4 | 3 | 3 | 3 |
| Microsoft Fabric IQ Ontology | Bind analytics and operations to shared entities | **3.2** | 3 | 4 | 3 | 3 | 2 | 4 |
| Apache Ossie Ontology Spec | Exchange business meaning across analytics models | **3.0** | 2 | 4 | 3 | 2 | 4 | 3 |

**Reading a tie.** STDO World Model and Markov-object capture both earn 25/30, or 4.2/5. STDO scores higher on Meaning and Reuse because it composes multiple domains and publishes reusable cuts. Markov capture gains those two points back on Check through held-out tests and explicit failure conditions. Its 5 for Check includes the experiment that failed the stronger blanket test. SHACL and Palantir both earn 22/30: one delivers a portable conformance verdict, the other a governed operational change.

These are my judgments from the cited specifications, product documentation, implementation reports and local case evidence as of 8 December 2026. A score reflects the highest documented capability I could substantiate in the named approach and its normal workflow. Optional capabilities require the stated configuration. Delivery distinguishes a worked design, a documented usable path and evidence of actual use. The numbers measure fit for this particular job. Use the grades as ordinal judgments about documented fit.

### Scoring rubric

| Principle | Question | 1 | 2 | 3 | 4 | 5 |
| --- | --- | --- | --- | --- | --- | --- |
| Capture | Where do domain concepts come from? | An author supplies the concepts. | Bind or import an existing vocabulary or structure. | Derive a draft model from a schema or structured data. | Propose meanings from documents, usage or observed behavior. | Compare plausible alternatives against evidence before accepting an identity or boundary. |
| Meaning | What distinctions can the model express? | Labels and descriptions. | Typed notes and links. | Types and relationships, or an explicit model of identity and difference. | Domain rules, constraints, treatments or actions over those entities. | A formal entailment semantics defines which additional domain facts follow. |
| Trace | Can a reader tell where a claim came from and why to trust it? | Origin is left to the author. | An annotation or reference can name a source. | An explicit binding links a model element to source data or an implementation. | Lineage is paired with ownership, curation or a review decision. | An individual published claim or concept can carry source evidence, its assessment and the revision or time to which it applies. |
| Check | How can a disputed claim be tested? | Read it and judge. | Check the document structure or its references. | Compare a claim with its sources or worked cases under a stated review procedure. | Run a semantic rule or test on data or behavior and inspect a specific result. | A formal decision criterion or prescribed falsification controls let another party challenge or reproduce the scoped verdict. |
| Reuse | How much meaning travels to another tool or team? | The result stays inside one application. | An API or host-specific export exposes it. | A useful subset travels, or the result must be refit to a new basis. | A complete model can be inspected and reused independently with explicit conventions or bindings. | An open exchange contract defines how independent tools consume the core artifact for its stated purpose. |
| Delivery | How strong is the evidence of delivery against its own purpose? | The intended outcome is stated. | A design or recipe describes the outcome. | A worked example or experiment shows the outcome. | A documented repeatable workflow delivers that kind of outcome on new inputs. | A second consumer, field deployment or multi-implementation report demonstrates the intended outcome. |

### Evidence for the scores

<details>
<summary>Markov-object capture · 4.2/5</summary>

- **Capture 5/5.** A matched lookalike and several contexts distinguish identity from incidental similarity.
- **Meaning 3/5.** The overlay models a candidate identity, its contextual variation and nearby alternatives.
- **Trace 5/5.** A published overlay records the representation version, ledger evidence, treatments and outcomes.
- **Check 5/5.** Held-out interventions and null peers challenge the direction. A separate conditional-independence gate can fail and did fail on tested bases.
- **Reuse 3/5.** Others can repeat the method. A learned direction needs its representation, and another basis needs new evidence.
- **Delivery 4/5.** The documented experiments run the procedure on new targets and contexts. The demonstrated outcome is a tested candidate boundary.

[Overlay construction](../../../../../../specification_methodology-3.3-candidates/rc.25/store1/releases/v3.3.0-rc.25/standards/WORLD_MODEL.md#markov-object-overlay-construction) · [Experimental results](../../../../../../constraint_emergence_ontology/markov_object_research/empirical_results.md)

</details>

<details>
<summary>STDO World Model · 4.2/5</summary>

- **Capture 5/5.** The entity-cut test requires discrimination from plausible alternatives.
- **Meaning 4/5.** State, treatments, covariance and declared loss express how meaning changes.
- **Trace 5/5.** Qualified ledger entries preserve evidence, authority and effective or observed coordinates.
- **Check 3/5.** A reviewer judges evidence proportional to the cut. Optional geometric tests are scored under Markov capture.
- **Reuse 4/5.** Versioned cuts compose by reference. Consumers choose the physical representation.
- **Delivery 4/5.** The profile gives a repeatable publication procedure. The trade-to-APRA example shows projections sharing one treatment.

[World Model profile](../../../../../../specification_methodology-3.3-candidates/rc.25/store1/releases/v3.3.0-rc.25/standards/WORLD_MODEL.md#constitutional-intents) · [Trade-to-APRA example](../../../../../../odd_world_model/examples/apra_liquidity_model/sandbox/20260419T000000Z_v1/proof/comparison/trade_to_apra_comparison.md)

</details>

<details>
<summary>LinkML · 4.0/5</summary>

- **Capture 3/5.** Schema Automator can bootstrap candidate structures from data and existing schemas.
- **Meaning 4/5.** Classes, slots, ranges, bounds and rules constrain modeled entities.
- **Trace 2/5.** Source metadata and URI mappings can be attached to model elements.
- **Check 5/5.** Instance-validation rules define whether records meet declared constraints on the supported subset.
- **Reuse 5/5.** An open metamodel and documented generators let independent consuming tools use a shared definition. Generated targets vary in coverage.
- **Delivery 5/5.** Monarch documents a real downstream model, Biolink, authored using LinkML.

[Schema Automator](https://linkml.io/schema-automator/) · [Instance validation](https://linkml.io/linkml-model/latest/docs/specification/05validation/) · [Monarch use](https://monarch-initiative.github.io/monarch-documentation/Repositories/biolink-model/) · [Source metadata](https://linkml.io/linkml-model/latest/docs/source/)

</details>

<details>
<summary>Google Knowledge Catalog · 3.8/5</summary>

- **Capture 4/5.** The catalog can enrich metadata from usage, schemas and documents and propose context.
- **Meaning 3/5.** The catalog represents assets, glossary terms and relationships. Referenced analytical models supply the underlying metric logic.
- **Trace 4/5.** Published context sets and verified queries attach curated guidance to the source assets.
- **Check 4/5.** Data-quality scans can evaluate specified rules on records and expose failing rows. This checks data quality, a narrower claim than correctness of every glossary term.
- **Reuse 3/5.** The Data Agent Kit exchanges context sets as OKF. Catalog search, permissions and enrichment still need the host.
- **Delivery 5/5.** Bloomberg Media describes using the catalog to support its deployed data-access agent.

[Catalog and customer account](https://cloud.google.com/blog/products/data-analytics/introducing-the-google-cloud-knowledge-catalog) · [Data-quality rules](https://docs.cloud.google.com/knowledge-catalog/docs/check-data-quality) · [Context exchange](https://docs.cloud.google.com/knowledge-catalog/docs/curate-context-sets-data-agent-kit)

</details>

<details>
<summary>Google OKF v0.3 · 3.8/5</summary>

- **Capture 4/5.** The supplied generation skill can form concept pages and cite claims from source material.
- **Meaning 2/5.** Core OKF uses typed concept documents and links. Richer domain semantics are producer conventions.
- **Trace 5/5.** Concepts can carry sources, dated verifications and attestations whose currency changes after edits.
- **Check 3/5.** The format distinguishes and records verification. Testing the truth of a domain claim relies on its verifier and evidence.
- **Reuse 5/5.** The open v0.3 contract specifies how independent producers and readers interpret the bundle.
- **Delivery 4/5.** Documented producer and consumer skills write, validate and read bundles.

[v0.3 announcement and tools](https://cloud.google.com/blog/products/data-analytics/introducing-okf-v0-3) · [Format specification](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)

</details>

<details>
<summary>W3C OWL 2 · 3.8/5</summary>

- **Capture 1/5.** The language starts with axioms supplied by a modeler.
- **Meaning 5/5.** Its semantics define entailment, equivalence and inconsistency.
- **Trace 2/5.** Axiom annotations can carry sources. OWL assigns their evidential weight to the author.
- **Check 5/5.** Entailment and consistency have specified truth conditions within the chosen semantics and profile.
- **Reuse 5/5.** Standard serializations and formal interpretations let independent reasoners consume the model.
- **Delivery 5/5.** The W3C test suite documents evaluations across reasoners.

[W3C primer](https://www.w3.org/TR/owl2-primer/) · [Test-suite status](https://www.w3.org/2007/OWL/wiki/Test_Suite_Status)

</details>

<details>
<summary>AWS Context · 3.7/5</summary>

- **Capture 4/5.** The service can induce a draft ontology from documents for human review.
- **Meaning 4/5.** Classes, links and imported rules give agents context about restrictions and relationships.
- **Trace 4/5.** Extracted entities retain their source document, and curation can accept or hold proposed groundings.
- **Check 3/5.** Draft checks catch structural issues. A reviewer checks whether terms and links match source meaning.
- **Reuse 3/5.** A draft ontology downloads as Turtle. The grounding graph, curation workflow and retrieval service require AWS.
- **Delivery 4/5.** Documented induction, review, publication and retrieval form a usable workflow.

[Ontology entry points](https://docs.aws.amazon.com/context/latest/userguide/ontology-entry-points.html) · [Draft review and export](https://docs.aws.amazon.com/context/latest/userguide/ontology-draft-review.html) · [Grounding review](https://docs.aws.amazon.com/context/latest/userguide/review-proposals.html)

</details>

<details>
<summary>Databricks Genie Ontology · 3.7/5</summary>

- **Capture 4/5.** Queries, dashboards and notebooks yield proposed business knowledge.
- **Meaning 4/5.** Snippets and modeled knowledge can describe metric logic, join relationships and business rules.
- **Trace 4/5.** Source assets, authorship and authority signals let users trace and curate what agents use.
- **Check 3/5.** Curators compare competing answers and the system ranks sources. A separate agent benchmark would test the agent as a whole.
- **Reuse 2/5.** An external agent can query the service through MCP. Serving and authority resolution run in Databricks.
- **Delivery 5/5.** Named users describe using governed pages and domain-specific definitions in real analytical work.

[Genie Ontology](https://docs.databricks.com/aws/en/genie/genie-ontology) · [GA and user accounts](https://www.databricks.com/blog/announcing-ga-genie-ontology)

</details>

<details>
<summary>Neo4j Ontology Graph Spec · 3.7/5</summary>

- **Capture 2/5.** Authors describe a graph and can bind the model to existing sources.
- **Meaning 4/5.** Property types, keys, cardinalities and other constraints describe a property graph.
- **Trace 3/5.** Named source-mapping extensions can tie modeled elements to data, and references can point to external definitions.
- **Check 4/5.** SDKs check model rules, and supported graph constraints can be enforced against data. The interoperability guide identifies the enforced subset.
- **Reuse 5/5.** The open schema and additional normative model rules define how independent readers can consume a Neo4j-style model.
- **Delivery 4/5.** Modeling, validation and migration have documented tool paths and SDK examples.

[Specification](https://neo4j.com/docs/ontology-graph-spec/) · [Model rules](https://neo4j.com/docs/ontology-graph-spec/format/rules/) · [Enforcement and mapping limits](https://neo4j.com/docs/ontology-graph-spec/format/interoperability/)

</details>

<details>
<summary>Palantir Ontology · 3.7/5</summary>

- **Capture 3/5.** Object creation can start with source data and its properties.
- **Meaning 4/5.** Object, link and action types describe business state and the changes users may make.
- **Trace 4/5.** Backing data grounds objects, and action logs can retain who changed what and when.
- **Check 4/5.** Submission rules can permit or refuse a concrete action. The committed outcome can be inspected.
- **Reuse 2/5.** Ontology Manager exports working state as JSON for import into Foundry. Operational actions depend on the host.
- **Delivery 5/5.** A published manufacturing deployment describes alerts that users could execute or dismiss, with writeback to the organization’s systems.

[Creation from data](https://www.palantir.com/docs/foundry/object-link-types/create-object-type) · [Action log](https://www.palantir.com/docs/foundry/action-types/action-log/index.html) · [Export and import](https://www.palantir.com/docs/foundry/ontology-manager/export-import) · [Deployment account](https://www.palantir.com/assets/xrfr7uokpv1b/5xy4MTuhPryETxVhhuCOLZ/0149197af040b1e9ed9f110b28316e82/Foundry_for_Supply_Chain_.pdf)

</details>

<details>
<summary>SHACL · 3.7/5</summary>

- **Capture 1/5.** The author chooses the shapes, targets and constraints.
- **Meaning 4/5.** Paths, logical conditions, types and cardinalities express data requirements.
- **Trace 2/5.** Reports identify the source shape. A claim about why the business chose that shape needs additional provenance.
- **Check 5/5.** For the supported shapes and inputs, other processors can compare the conformance result and specified report details.
- **Reuse 5/5.** W3C defines the RDF shapes and validation report used by independent processors.
- **Delivery 5/5.** The public implementation suite compares actual processor reports with expected results.

[W3C Recommendation](https://www.w3.org/TR/shacl/) · [Implementation results](https://w3c.github.io/data-shapes/data-shapes-test-suite/)

</details>

<details>
<summary>Snowflake Business Ontology · 3.3/5</summary>

- **Capture 4/5.** The documented Cortex Sense integration proposes definitions, relationships and links for review.
- **Meaning 3/5.** Business Ontology governs scoped concepts and relations. Semantic Views own executable calculations.
- **Trace 4/5.** Definitions record ownership and approval and point to implementing assets.
- **Check 3/5.** A steward can resolve conflicting definitions against their scope and sources and approve the result.
- **Reuse 3/5.** Ossie and RDF exchange move terms and relations. Agent serving and approval enforcement remain in Snowflake.
- **Delivery 3/5.** The announcement shows the workflow on a worked metric and describes public preview as forthcoming.

[Snowflake announcement and FAQ](https://www.snowflake.com/en/blog/business-ontology-context/)

</details>

<details>
<summary>Microsoft Fabric IQ Ontology · 3.2/5</summary>

- **Capture 3/5.** Fabric can generate an ontology from an existing Power BI semantic model.
- **Meaning 4/5.** Entity hierarchies, business rules and bound metrics add domain behavior and calculation context.
- **Trace 3/5.** Bindings identify the source for instances, properties, relationships and measures.
- **Check 3/5.** The ontology attaches natural-language rules that consumers can review. Automated triggers are configured separately in Activator.
- **Reuse 2/5.** TMDL exports are inspectable. Fabric-specific extensions, bindings and the consuming experience remain dependencies.
- **Delivery 4/5.** The preview documents a repeatable path from a semantic model to a bound ontology and a consuming agent or dashboard.

[Fabric IQ ontology](https://learn.microsoft.com/en-us/fabric/iq/ontology/overview) · [Item definition](https://learn.microsoft.com/en-us/rest/api/fabric/articles/item-management/definitions/ontology-definition) · [Business rules and enforcement](https://learn.microsoft.com/en-us/fabric/iq/ontology/how-to-use-rules)

</details>

<details>
<summary>Apache Ossie Ontology Spec · 3.0/5</summary>

- **Capture 2/5.** Authors define concepts and map existing logical models into them.
- **Meaning 4/5.** Concepts and relationships can carry constraints and derivations.
- **Trace 3/5.** Separate mapping documents identify the semantic model and the fields that implement a concept.
- **Check 2/5.** The common evidence supports document and reference checks. Business-rule execution depends on how the consumer implements expressions.
- **Reuse 4/5.** Open ontology and mapping documents travel together. Equivalent evaluation of expressions is a separate implementation concern.
- **Delivery 3/5.** The draft supplies worked mappings. The sources reviewed here establish less about end-to-end exchange of the ontology rules.

[Ontology and mappings](https://github.com/apache/ossie/blob/main/ontology/ontology.md) · [Expression interoperability discussion](https://github.com/apache/ossie/issues/361) · [Published validator schema](https://github.com/apache/ossie/blob/main/ontology/ontology.json)

</details>

## Product comparison grid

Suppose a customer places one order. The carrier assigns two tracking numbers, and one parcel arrives after the promised date. The examples show what success would look like for each approach in that same situation. They illustrate intended use, rather than reporting product tests.

| Product or method | Primary purpose | Who uses it | What success looks like for the split shipment |
|---|---|---|---|
| **STDO World Model** | Recover what a domain treats as real, publish the evidence, and compose that account with other domains while preserving local meaning. | Domain experts, model builders and downstream teams | Sales measures one order against a customer promise. Fulfilment tracks two parcels. The published model explains how the two parcel outcomes contribute to the order outcome, who owns each rule, and what the order summary loses. [World Model intents](../../../../../../specification_methodology-3.3-candidates/rc.25/store1/releases/v3.3.0-rc.25/standards/WORLD_MODEL.md#constitutional-intents) |
| **Markov-object capture** | Discover which distinctions make an object persist across changes of context, and test whether the proposed boundary is sufficient for the claim. | An investigator deciding what counts as the same object | Compare the same parcel across relabellings with a similar parcel on the same order. Test the proposed identity distinction on held-out cases. A candidate can survive that test while the stronger blanket claim remains open. [Construction and promotion](../../../../../../specification_methodology-3.3-candidates/rc.25/store1/releases/v3.3.0-rc.25/standards/WORLD_MODEL.md#markov-object-overlay-construction) |
| **W3C OWL 2** | Make the logical consequences of a shared vocabulary computable. | Ontology authors and systems that draw inferences | Given the fact that a parcel is late and an axiom that every late parcel is a service exception, a reasoner infers the exception. Whether the whole order is an exception depends on further axioms. [W3C primer](https://www.w3.org/TR/owl2-primer/) |
| **SHACL** | Decide whether supplied RDF data meets a declared contract. | Data publishers and consumers accepting a graph | If a delivered parcel must have one actual delivery time, a validation report identifies the parcel that lacks it and the constraint it violated. [W3C Recommendation](https://www.w3.org/TR/shacl/) |
| **LinkML** | Let teams maintain one data model and use it in several tools and formats. | Schema authors, data producers and application developers | A curator defines a required tracking identifier once. A generated JSON Schema and a Python consumer can use that definition when exchanging parcel records. [LinkML generators](https://linkml.io/linkml/generators/) |
| **Apache Ossie Ontology Spec** | Preserve shared business meaning when analytics tools use different logical data models. | Analytics engineers and BI tool builders exchanging models | Two analytics systems map their local delivery-event fields to the same business concept. A consumer can inspect both mappings and see what each timestamp means. [Apache Ossie](https://github.com/apache/ossie/blob/main/ontology/ontology.md) |
| **Neo4j Ontology Graph Spec** | Give tools and agents a common, machine-readable description of what a property graph means. | Graph modelers, import-tool authors and agent developers | An importer and an agent read the same versioned model and agree that an order can have several parcels and which relationship connects them. [Neo4j specification](https://neo4j.com/docs/ontology-graph-spec/) |
| **Google OKF v0.3** | Let knowledge move between people, agents and tools with enough context to interpret and assess it. | Knowledge publishers and independent consumers | A second agent opens a portable bundle and finds the delivery policy, its source and its review date, when the publisher supplied them. [OKF v0.3](https://cloud.google.com/blog/products/data-analytics/introducing-okf-v0-3) |
| **Palantir Ontology** | Connect operational knowledge to decisions and authorized actions that change the business state. | An operations team handling an exception | A dispatcher identifies the late parcel, sees the affected order and invokes a configured action that opens an exception against the correct shipment. [Foundry action model](https://www.palantir.com/docs/foundry/action-types/overview) |
| **Microsoft Fabric IQ Ontology** | Give analytics and operations in Fabric a common business model bound to live or analytical data sources. | Fabric domain teams, analysts and agent builders | A dashboard and an agent can resolve the same shipment entity, its order relationship and the delivery metric bound to the source semantic model. [Microsoft Learn](https://learn.microsoft.com/en-us/fabric/iq/ontology/overview) |
| **Snowflake Business Ontology** | Give business terms an accountable, approved meaning that agents can follow to its implementations. | Business owners, data stewards and analytics agents | A steward approves the definition of late order. An agent can find its owner and the semantic views implementing it, even when several teams publish delivery metrics. [Snowflake overview](https://www.snowflake.com/en/blog/business-ontology-context/) |
| **Databricks Genie Ontology** | Make the organization’s analytical know-how available to agents answering business questions. | Analysts and agents working with Databricks data | Genie can ground a late-order answer in the logistics team’s curated definition and calculation used in its work, and show the contributing sources. [Genie documentation](https://docs.databricks.com/aws/en/genie/genie-ontology) |
| **AWS Context** | Give an agent the enterprise context relevant to its question across distributed sources. | An agent developer grounding answers in enterprise data | For a question about the late parcel, the agent retrieves the applicable delivery-policy concept, supporting document and grounded tracking table. [AWS ontology entry points](https://docs.aws.amazon.com/context/latest/userguide/ontology-entry-points.html) |
| **Google Knowledge Catalog** | Help people and agents discover the data asset and analytical context appropriate to a task. | A data consumer deciding which source to use | A search for delivery performance leads to an accessible, governed parcel-events dataset and a verified query pattern for working with it. [Google Cloud overview](https://cloud.google.com/blog/products/data-analytics/introducing-the-google-cloud-knowledge-catalog) |

**Why the unit matters.** A carrier can identify a parcel, a retailer can count a late order, and a dispatcher can open a service exception. All three can be right about the same delivery. STDO makes the relationship between those accounts inspectable. Markov-object capture tests which observations distinguish one parcel from another after labels or context change. That distinction matters before the business builds a metric or authorizes an action on the result.

## Original landscape

![The Ontology Landscape, December 2026. Open specifications in teal and managed implementations in orange, plotted by semantic portability and ontology expressiveness.](20261208T050818Z_ONTOLOGY_LANDSCAPE.svg)

The graph reproduces the positions, legend and date labels in the supplied screenshot. Its scale is qualitative. The two additional methods appear in the comparison below.

## The projects

### Open specifications

- **W3C OWL 2** (Dec 2012). A formal language for stating what things are and what follows from their relationships. A reasoner can discover a class membership the author never asserted. [W3C primer](https://www.w3.org/TR/owl2-primer/)
- **Apache Ossie Ontology Spec** (May 2026 draft). An open business ontology for analytics. It lets different logical data models say which of their fields implement the same business concept. [Apache ontology draft](https://github.com/apache/ossie/blob/main/ontology/ontology.md)
- **LinkML** (Jun 2021). A schema-authoring language and toolchain. One YAML model can yield validators, exchange schemas and programming-language types. [LinkML documentation](https://linkml.io/linkml/) · [Generators](https://linkml.io/linkml/generators/)
- **SHACL** (Jul 2017). A language for stating what a conforming RDF graph must contain. It can report exactly which node violates a named constraint. [W3C Recommendation](https://www.w3.org/TR/shacl/)
- **Neo4j Ontology Graph Spec** (Nov 2026). A portable document for describing the meaning and permitted structure of a Neo4j-style property graph. [Specification](https://neo4j.com/docs/ontology-graph-spec/) · [Core primitives](https://neo4j.com/blog/developer/the-neo4j-ontology-graph-specification-a-pragmatic-open-ai-first-approach/)
- **Google OKF v0.3** (Nov 2026). Open Knowledge Format packages human- and agent-readable concepts with lightweight metadata, links and trust history. [v0.3 release and conformance](https://cloud.google.com/blog/products/data-analytics/introducing-okf-v0-3) · [Format specification](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)

### Managed implementations

- **Palantir Ontology** (By 2021). An operational model that connects enterprise data to objects people can act on. An action can update an object and its links under business rules. [Platform and action model](https://www.palantir.com/docs/foundry/getting-started/foundry-platform-summary-llm) · [Object types](https://www.palantir.com/docs/foundry/object-link-types/object-types-overview)
- **AWS Context** (Dec 2026). A managed service that can draft an ontology from documents and use it to extract and connect evidence for an agent’s question. [Ontology entry points](https://docs.aws.amazon.com/context/latest/userguide/ontology-entry-points.html) · [Supported file format](https://docs.aws.amazon.com/context/latest/userguide/ontology-formal-files.html)
- **Microsoft Fabric IQ Ontology** (Nov 2025). A business model bound to Fabric data. A team can extend an existing Power BI model with entity hierarchies, relationships, rules and agent-facing context. [Microsoft Learn overview](https://learn.microsoft.com/en-us/fabric/iq/ontology/overview)
- **Snowflake Business Ontology** (Nov 2026). A governed vocabulary for business concepts and metrics. One approved term can point to several semantic views that calculate it. [Snowflake announcement and interoperability](https://www.snowflake.com/en/blog/business-ontology-context/)
- **Databricks Genie Ontology** (GA Nov 2026). A business vocabulary learned from how people already use data. A domain owner can give an explicit definition priority over learned snippets. [Product documentation](https://docs.databricks.com/aws/en/genie/genie-ontology) · [Curation and GA](https://www.databricks.com/blog/announcing-ga-genie-ontology)
- **Google Knowledge Catalog** (Apr 2026). A metadata catalog that helps people and agents find the right data and its business context. Its subject is usually a governed data asset. [Catalog overview](https://cloud.google.com/blog/products/data-analytics/introducing-the-google-cloud-knowledge-catalog) · [Context-set exchange](https://docs.cloud.google.com/knowledge-catalog/docs/curate-context-sets-data-agent-kit)

### Ontology capture methods

- **STDO World Model**. Recovers the objects an operating domain already treats as real. It publishes the evidence for each boundary and explains what happens to the object when another domain uses it. [Installed STDO 3.3.0-rc.25 profile](../../../../../../specification_methodology-3.3-candidates/rc.25/store1/releases/v3.3.0-rc.25/standards/WORLD_MODEL.md)
- **Markov-object capture**. Discovers an object by asking which distinctions preserve its identity across changes of context. In a declared representation space it produces a testable candidate boundary. [STDO construction and publication law](../../../../../../specification_methodology-3.3-candidates/rc.25/store1/releases/v3.3.0-rc.25/standards/WORLD_MODEL.md) · [Research account](../../../../../../constraint_emergence_ontology/world_model_project_paper.md) · [Experimental results](../../../../../../constraint_emergence_ontology/markov_object_research/empirical_results.md)

## Feature matrix

| Approach | How the model is captured | Identity and relationships | Evidence and authority | What can be checked or inferred | What travels across platforms |
|---|---|---|---|---|---|
| **W3C OWL 2** | An author states domain axioms and instance facts. | Classes, individuals and object or data properties. Equivalent classes and identity axioms express sameness. | Imports and annotations can identify definitions and sources. Evidence policy is up to the author. | Under open-world semantics a reasoner can infer types and detect inconsistency. An unknown value can remain possible. | Exchange ontology documents using standard serializations, commonly RDF. Choose a reasoner that supports the chosen profile. |
| **Apache Ossie Ontology Spec** | Define business concepts, then map fields and expressions from logical semantic models. | Named concepts, properties and relationships. Optional IRIs connect terms to external vocabularies. | Separate mapping documents identify the ontology and semantic model being connected. | The draft expresses required conditions and derivations. A consumer must implement the applicable rule or mapping. | Exchange separate ontology and mapping documents. Retain the mappings when the same term has different physical implementations. |
| **LinkML** | Author classes, reusable slots and enumerations in YAML. Map vocabulary terms to URIs. | Range, inheritance, identifiers and class-valued slots specify objects and links. | URI mappings and schema metadata document vocabulary alignment. Source observations can be modeled as data. | Check instance data against slot ranges, required values and cardinalities. Generators expose different subsets of the model. | Keep the LinkML source and generate artifacts such as JSON Schema, SHACL or Python classes. Target expressiveness varies. |
| **SHACL** | Select focus nodes and author shapes for their expected graph structure. | Node shapes and property paths constrain existing RDF terms, values and relationships. | A report identifies the focus node, source shape and constraint. Domain provenance can be modeled in the data. | Checks concrete graphs for counts, datatypes, classes and other conditions. Results identify violations. | RDF shapes graphs travel between SHACL processors. Extensions require a processor that supports them. |
| **Neo4j Ontology Graph Spec** | Model node and relationship types in YAML or JSON, by hand or with tooling. | Stable model IDs, labels, aliases, typed properties and cardinalities at relationship ends. | Element references can link to external definitions. Extensions can record source mappings. | JSON Schema checks the model document. It can declare graph keys, uniqueness and type constraints for a consuming tool. | The document and schema are public. Consumers must understand property-graph types and any extensions they use. |
| **Google OKF v0.3** | Write or export a Markdown page per concept with YAML front matter. Only the type field is required. | Typed concept files and links form a navigable graph. Files can point to other knowledge or assets. | Optional provenance, freshness, lifecycle and attestations travel with the bundle. | Conformance governs how tools read a bundle. Missing optional fields or broken links do not invalidate the entire bundle. | Share ordinary files independently of Google Cloud. Producers and consumers can implement the published v0.3 rules. |
| **Palantir Ontology** | Define object, link and action types, then map the types to backing data. | Typed objects with keys, properties, interfaces and links. Actions describe permitted changes. | Backing sources ground object properties. Permissions control who can see or change objects. | Action submission criteria and rules govern edits and side effects in Foundry. | Applications consume the ontology through Foundry APIs and SDKs. Running the same actions elsewhere requires equivalent behavior. |
| **AWS Context** | Start from a built-in ontology, upload one in Turtle, or induce a draft from documents for review. | Ontology classes, properties and typed edges connect extracted entities, documents and grounded catalog tables. | Extracted entities link to their source documents. A curation policy can hold proposed groundings for review. | Imports receive checks. During retrieval, restrictions and rules are supplied to the agent as context. | A supplied RDF vocabulary can travel. Graph construction, grounding, curation and retrieval run in AWS Context. |
| **Microsoft Fabric IQ Ontology** | Define the ontology directly or generate it from a Power BI semantic model and enrich it. | Entity and relationship types, properties, inheritance, namespaces and metrics. | Bindings identify the source for instances, properties and relationships. A source model can retain ownership of a DAX calculation. | Rules and bound metrics convey business logic to Fabric consumers and agents. | Fabric items, bindings and agents deliver the working model. Reusing its business meaning elsewhere requires mapping those dependencies. |
| **Snowflake Business Ontology** | Owners define or import terms, relate them, and approve their links to data implementations. | Business concepts, metrics and typed relationships can span several semantic views. | Owner and approval status accompany definitions. Links identify the views or tables implementing them. | Approval controls which definitions reach agents. A semantic view owns the metric calculation. | Business concepts and relations can be exchanged through Ossie or RDF. Snowflake supplies the governance and query runtime. |
| **Databricks Genie Ontology** | Mine SQL, notebooks and dashboards for snippets. Curators write Pages and group assets by domain. | Snippets capture metrics, business logic and relationships. Pages name concepts and link related assets. | Snippets retain source, lineage and permissions. Pages have owners and take precedence over learned context. | Genie selects, cites and applies relevant knowledge to questions. Domain curation controls which definitions carry authority. | Other agents can query it through MCP. Serving, permissions and curation remain in Databricks. |
| **Google Knowledge Catalog** | Ingest metadata and enrich it from schemas, query history, documents and BI models. Teams can curate context. | Assets, glossary terms, data products, relationships and verified query patterns. | Catalog metadata binds context to source assets. Source permissions govern discovery. | Semantic search retrieves relevant assets. Verified SQL patterns guide analysis. Several enrichment functions were announced in preview. | The service runs in Google Cloud. Its Data Agent Kit documents import and export of published context sets in OKF v0.2. |
| **STDO World Model** | Trace observed behavior, records, rules, code and testimony. Assure attribute claims in a ledger and recover an entity boundary at the required abstraction. | A published entity cut states identity, boundary, authority, state, evidence, treatment, covariance and ambiguity. An explicitly justified absence is allowed. | Claims trace to sources and local authority. The ledger can record when a claim was effective, observed and published. | Distinguish plausible alternatives with evidence proportional to the claim. Record what a cross-domain treatment preserves, changes or loses. | Versioned cuts compose by reference across domains. Tables, contracts and mappings can be projected from the same model. The profile leaves storage to its consumer. |
| **Markov-object capture** | Collect examples across contexts and matched lookalikes. Estimate an identity direction from their differences. Vary the context or intervene on the direction. | Separate an invariant core from its context-dependent coat. A candidate effective blanket is a low-rank projection in a stated representation space. | Retain paired observations, the comparison peers, representation version, operations and outcomes on held-out contexts. | A held-out intervention tests identity preservation or transfer. Establishing a formal blanket also requires a direction-level conditional-independence result on the claimed basis. | The procedure is reusable. An estimated direction belongs to its representation and version. Applying it in a new space requires new evidence. |

## Two ways to test an object boundary

**Follow a trade into liquidity reporting.** In the local trade-to-APRA example, a mapping document, a dbt model and a cross-domain transform share an account of what happens to the trade. Detailed commodity-product meaning drops out of the reporting view. STDO records the loss and the interpretation back to the source domain, so a reader can tell which claims the downstream figure supports. [Trade-to-APRA example](../../../../../../odd_world_model/examples/apra_liquidity_model/sandbox/20260419T000000Z_v1/proof/comparison/trade_to_apra_comparison.md)

**Try changing what carries the identity.** In the Markov-object experiments, the author compared targets with matched peers, estimated a direction in the representation and intervened on it in held-out prompts. The direction transferred identity signal. A later test still recovered target information after conditioning on the chosen directions. That is evidence for a candidate boundary. A formal blanket requires the stronger conditional-independence test on the claimed subject and basis. [Experiments and synthesis](../../../../../../constraint_emergence_ontology/markov_object_research/empirical_results.md)

**What travels depends on what was captured.** An STDO entity cut can travel with its supporting evidence, authority and record of cross-domain loss. The Markov-object capture procedure can also travel. Its measured direction is specific to a representation and must earn its interpretation again in a new space. An ordinary STDO entity cut can be published on its own evidence, with a Markov-object overlay added where a geometric claim is warranted. [STDO World Model, private 3.3.0-rc.25](../../../../../../specification_methodology-3.3-candidates/rc.25/store1/releases/v3.3.0-rc.25/standards/WORLD_MODEL.md)
