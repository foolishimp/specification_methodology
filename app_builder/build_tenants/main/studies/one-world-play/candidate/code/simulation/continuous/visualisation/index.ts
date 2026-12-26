// T-034: the exact v3 adapter and reusable, UI-free presentation exports.
export { project, responsibilityGroups } from './model.ts';
export { inspectSystems } from './systems.ts';
export { buildLanes, buildPresentation, renderText } from './presentation.ts';
export type { Answer, Question, Confirmation, Fact, Relation, InputUse, Visit, Camera, Perspective, Lane, Scene, Gap, ProjectionInput, ResponsibilityGroup } from './model.ts';
export type { SystemView, SystemNode, SystemEdge } from './systems.ts';
export type { LaneSpec, BusinessLane, PresentationOptions, Presentation, SceneNode, Dependency, Point } from './presentation.ts';
