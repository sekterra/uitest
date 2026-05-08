import LoginFirstSequencer from './sequencer.js'

export default {
  test: {
    testTimeout: 30000,
    hookTimeout: 10000,
    reporters: ['verbose', 'html'],
    outputFile: {
      html: './reports/result.html'
    },
    sequence: {
      sequencer: LoginFirstSequencer,
    },
  }
}