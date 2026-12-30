import type { E2EConfig } from 'e2e';
import { web } from '@e2e-dev/web';

export default {
  tests: 'e2e/**/*.e2e.ts',
  targets: [{
    engine: web(),
    app: {
      url: 'http://127.0.0.1:5179',
      command: {
        executable: 'npm',
        args: ['run', 'dev', '--', '--host', '127.0.0.1', '--port', '5179', '--strictPort'],
        log: '.e2e/logs/app.log'
      }
    }
  }]
} satisfies E2EConfig;
