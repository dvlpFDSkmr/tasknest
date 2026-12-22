import { withLogger, type Handler } from "@/lib/middleware";

const handler: Handler = (req, res) => {
  res.status(200).json({ status: "ok", time: new Date().toISOString });
};

// Export withLogger(handler) , the wrapper.
export default withLogger(handler);
