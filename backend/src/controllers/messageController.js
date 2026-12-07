const Message = require("../models/Message");
const asyncHandler = require("../utils/asyncHandler");
const { ok, fail } = require("../utils/apiResponse");
const { checkChatAccess } = require("../utils/chatAccess");

const listMessages = asyncHandler(async (req, res) => {
  const { requestId } = req.query;
  const access = await checkChatAccess(requestId, req.userId);
  if (!access.allowed) return fail(res, 403, access.reason);

  const messages = await Message.find({ requestId }).sort({ sentAt: 1 });
  return ok(res, messages);
});

module.exports = { listMessages };
