import { AsyncLocalStorage } from 'node:async_hooks';

/** Holds the id of the visitor whose request is being handled. */
export const currentSandbox = new AsyncLocalStorage();

function sandboxId() {
  const id = currentSandbox.getStore();
  // Stop here rather than read or change every visitor's data.
  if (!id) throw new Error('Demo mode: a query ran outside a visitor sandbox');
  return id;
}

/** Limits every query, summary and new incident to the current visitor. */
export function sandboxPlugin(schema) {
  schema.add({ sandbox: { type: String, required: true, index: true, select: false } });

  schema.pre(
    ['find', 'findOne', 'countDocuments', 'findOneAndUpdate', 'findOneAndDelete', 'deleteMany'],
    function limitQuery() {
      this.where({ sandbox: sandboxId() });
    },
  );
  schema.pre('aggregate', function limitAggregate() {
    this.pipeline().unshift({ $match: { sandbox: sandboxId() } });
  });
  schema.pre('validate', function setSandbox() {
    if (this.isNew) this.sandbox = sandboxId();
  });
  schema.set('toJSON', {
    transform: (doc, json) => {
      delete json.sandbox;
      return json;
    },
  });
}
