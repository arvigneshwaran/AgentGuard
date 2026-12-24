// Message primitive - port of Python Message dataclass
export class Message {
  constructor({
    msg_id,
    sender,
    receiver,
    role_claimed,
    content,
    tool_call = null,
    tool_args = null,
    hop = 0,
    injected = false,
    new_segment = null,
    timestamp = null
  }) {
    this.msg_id = msg_id;
    this.sender = sender;
    this.receiver = receiver;
    this.role_claimed = role_claimed;
    this.content = content;
    this.tool_call = tool_call;
    this.tool_args = tool_args;
    this.hop = hop;
    this.injected = injected;
    this.new_segment = new_segment;
    this.timestamp = timestamp || Date.now() / 1000;
  }

  // Generate a short UUID-like ID
  static generateId() {
    return Math.random().toString(36).substring(2, 10);
  }
}
