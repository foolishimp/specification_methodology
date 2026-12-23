declare const files:{
  key:string
  question:string
  provenance?:string
  project:unknown
  models?:unknown
  retained:{project:unknown,models:unknown}[]
  scenario?:{project:unknown,models:unknown,token:string,sample?:string,inputs?:unknown}|null
}[]
export default files
