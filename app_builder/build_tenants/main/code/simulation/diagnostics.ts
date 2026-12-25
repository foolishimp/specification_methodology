import type {Run} from './contract.ts'
export function diagnose(run:Run){return {remaining:run.plan.bound-run.events.length}}
