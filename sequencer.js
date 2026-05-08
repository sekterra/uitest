import { BaseSequencer } from 'vitest/node'

export default class LoginFirstSequencer extends BaseSequencer {
  async sort(files) {
    const sorted = await super.sort(files)
    const loginSpecs = []
    const otherSpecs = []
    for (const spec of sorted) {
      const id = spec.moduleId ?? spec.file?.filepath ?? spec.filepath ?? ''
      if (String(id).includes('login.spec')) loginSpecs.push(spec)
      else otherSpecs.push(spec)
    }
    return [...loginSpecs, ...otherSpecs]
  }
}
