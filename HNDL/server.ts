import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';
import { QShieldEngine } from './server/qshieldEngine';
import type { UserRole } from './src/types/qshield';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function getRoleFromRequest(req: express.Request, fallback: UserRole): UserRole {
  const headerRole = req.header('x-qshield-role');
  if (
    headerRole === 'Admin' ||
    headerRole === 'Security Analyst' ||
    headerRole === 'Auditor'
  ) {
    return headerRole;
  }
  return fallback;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  const engine = new QShieldEngine();

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'q-shield-ai', time: Date.now() });
  });

  app.get('/api/state', (_req, res) => {
    res.json(engine.getSnapshot());
  });

  app.post('/api/role', (req, res) => {
    const role = req.body?.role as UserRole;
    const snapshot = engine.setCurrentRole(role);
    res.json({ ok: true, snapshot });
  });

  // Preserved Transaction & Token APIs
  app.post('/api/transactions/initiate', (req, res) => {
    const result = engine.initiateTransaction(req.body ?? {});
    res.status(result.ok ? 200 : 400).json(result);
  });

  app.post('/api/transactions/authorize', (req, res) => {
    const { transactionId, token } = req.body ?? {};
    if (typeof transactionId !== 'string' || !transactionId) {
      res.status(400).json({
        ok: false,
        error: 'transactionId is required.',
        snapshot: engine.getSnapshot(),
      });
      return;
    }
    const result = engine.authorizeTransaction(transactionId, token);
    res.status(result.ok ? 200 : 403).json(result);
  });

  app.post('/api/tokens/expire-demo', (req, res) => {
    const { tokenId } = req.body ?? {};
    const result = engine.expireTokenEarlyForDemo(tokenId);
    res.status(result.ok ? 200 : 400).json(result);
  });

  app.post('/api/attacker/replay', (req, res) => {
    const { captureId, targetTransactionId } = req.body ?? {};
    const result = engine.attemptAttackerReplay(captureId, targetTransactionId);
    res.status(200).json(result);
  });

  app.post('/api/attacker/tamper', (req, res) => {
    const { originalAmountInr, tamperedAmountInr } = req.body ?? {};
    const result = engine.simulateTransactionTampering(
      Number(originalAmountInr) || 5000,
      Number(tamperedAmountInr) || 50000,
    );
    res.status(200).json(result);
  });

  app.post('/api/quantum/run', (req, res) => {
    const { baseA, shots } = req.body ?? {};
    const result = engine.runQuantumDemo({
      baseA: typeof baseA === 'number' ? baseA : Number(baseA) || 7,
      shots: typeof shots === 'number' ? shots : Number(shots) || 1024,
    });
    res.json(result);
  });

  // Cryptographic Inventory APIs
  app.post('/api/inventory/assets', (req, res) => {
    const role = getRoleFromRequest(req, engine.getSnapshot().currentRole);
    const result = engine.addCryptographicAsset(req.body ?? {}, role);
    res.status(result.ok ? 200 : result.error?.includes('permission') ? 403 : 400).json(result);
  });

  app.put('/api/inventory/assets/:assetId', (req, res) => {
    const role = getRoleFromRequest(req, engine.getSnapshot().currentRole);
    const result = engine.updateCryptographicAsset(req.params.assetId, req.body ?? {}, role);
    res.status(result.ok ? 200 : result.error?.includes('permission') ? 403 : 400).json(result);
  });

  app.delete('/api/inventory/assets/:assetId', (req, res) => {
    const role = getRoleFromRequest(req, engine.getSnapshot().currentRole);
    const result = engine.deleteCryptographicAsset(req.params.assetId, role);
    res.status(result.ok ? 200 : result.error?.includes('permission') ? 403 : 400).json(result);
  });

  app.post('/api/inventory/import-csv', (req, res) => {
    const role = getRoleFromRequest(req, engine.getSnapshot().currentRole);
    const result = engine.importAssetsFromCsv(req.body?.csvText ?? '', role);
    res.status(result.ok ? 200 : result.error?.includes('permission') ? 403 : 400).json(result);
  });

  // Risk Weights & Migration Planner APIs
  app.put('/api/risk/weights', (req, res) => {
    const role = getRoleFromRequest(req, engine.getSnapshot().currentRole);
    const result = engine.updateRiskWeights(req.body ?? {}, role);
    res.status(result.ok ? 200 : 403).json(result);
  });

  app.put('/api/migration/:planId', (req, res) => {
    const role = getRoleFromRequest(req, engine.getSnapshot().currentRole);
    const result = engine.updateMigrationPlan(req.params.planId, req.body ?? {}, role);
    res.status(result.ok ? 200 : result.error?.includes('permission') ? 403 : 400).json(result);
  });

  // AI Security Intelligence API
  app.post('/api/ai/analyze', async (_req, res) => {
    const result = await engine.runAiSecurityAnalysis();
    res.json(result);
  });

  app.post('/api/demo/reset', (_req, res) => {
    const snapshot = engine.resetDemo();
    res.json({ ok: true, snapshot });
  });

  app.get('/api/collections/:name', (req, res) => {
    const data = engine.getCollection(req.params.name);
    if (data === null) {
      res.status(404).json({ error: 'Collection not found.' });
      return;
    }
    res.json({ collection: req.params.name, records: data });
  });

  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const PORT = 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Q-SHIELD AI server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Q-SHIELD AI server:', err);
  process.exit(1);
});
