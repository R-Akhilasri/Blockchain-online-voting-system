const cron = require("node-cron");
const Election = require("../models/Election");

// status logic
const calculateStatus = (startDate, endDate) => {
  const now = new Date();

  const nowStr = now.toISOString().split("T")[0];
  const startStr = new Date(startDate).toISOString().split("T")[0];
  const endStr = new Date(endDate).toISOString().split("T")[0];

  if (nowStr < startStr) return "upcoming";
  if (nowStr >= startStr && nowStr < endStr) return "live";
  return "completed";
};

// run every minute
cron.schedule("* * * * *", async () => {
  try {
    console.log("Running election status updater...");

    const elections = await Election.find();

    for (const e of elections) {
      const newStatus = calculateStatus(e.startDate, e.endDate);

      if (e.status !== newStatus) {
        await Election.updateOne(
          { _id: e._id },
          { status: newStatus }
        );

        console.log(`Updated: ${e._id} → ${newStatus}`);
      }
    }

  } catch (err) {
    console.error("CRON ERROR:", err);
  }
});