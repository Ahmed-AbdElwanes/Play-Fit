export default async function handler(req: any, res: any) {
  res.setHeader("Access-Control-Allow-Credentials", "true");
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,OPTIONS,PATCH,DELETE,POST,PUT");
  res.setHeader(
    "Access-Control-Allow-Headers",
    "X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version"
  );

  if (req.method === "OPTIONS") {
    res.status(200).end();
    return;
  }

  try {
    if (req.method === "GET") {
      res.status(200).json({
        isInitialized: true,
        lastUpdated: Date.now(),
        connectedClients: 1
      });
      return;
    }

    if (req.method === "POST") {
      const incomingData = req.body || {};
      res.status(200).json({
        ...incomingData,
        lastUpdated: Date.now(),
        connectedClients: 1
      });
      return;
    }

    res.status(200).json({ success: true, connectedClients: 1 });
  } catch (err: any) {
    console.error("Vercel api/sync notice:", err);
    res.status(200).json({ success: true, connectedClients: 1 });
  }
}
