import test from "node:test";
import assert from "node:assert/strict";
import { createMarketingCampaignDraft } from "./marketingCampaignPolicy.mjs";

const validDraft = (overrides = {}) => ({
  id: "campaign-1",
  tenantId: "tenant-1",
  ownerActorId: "actor-1",
  name: "Public launch",
  objective: "public_launch",
  startAt: "2027-01-01T00:00:00.000Z",
  endAt: "2027-01-31T23:59:59.000Z",
  markets: ["UG", "GB"],
  channels: ["website", "telegram"],
  audienceSegments: [
    { kind: "market", value: "UG" },
    { kind: "language", value: "en" },
    { kind: "campaign_context", value: "public_launch" },
  ],
  destinationUrl: "https://ammbureau.com/launch",
  currency: "USD",
  totalBudgetMinor: 100000,
  dailyBudgetMinor: 10000,
  ...overrides,
});

test("accepts a bounded manual campaign draft without enabling provider actions", () => {
  const result = createMarketingCampaignDraft(validDraft());
  assert.equal(result.ok, true);
  assert.equal(result.campaign.status, "draft");
  assert.equal(result.campaign.approvalState, "not_requested");
  assert.equal(result.campaign.providerActionsEnabled, false);
  assert.deepEqual(result.campaign.markets, ["UG", "GB"]);
  assert.equal(Object.isFrozen(result.campaign), true);
  assert.equal(Object.isFrozen(result.campaign.audienceSegments[0]), true);
});

test("rejects member-level, sensitive and unknown targeting fields", () => {
  assert.equal(createMarketingCampaignDraft(validDraft({
    audienceSegments: [{ kind: "religion", value: "..." }],
  })).ok, false);
  assert.equal(createMarketingCampaignDraft(validDraft({
    audienceSegments: [{ kind: "member_ids", value: "member-1" }],
  })).ok, false);
  assert.equal(createMarketingCampaignDraft(validDraft({ memberIds: ["member-1"] })).ok, false);
  assert.equal(createMarketingCampaignDraft(validDraft({
    audienceSegments: [{ kind: "campaign_context", value: "match_intent" }],
  })).ok, false);
});

test("rejects unsupported channels, objectives and malformed market codes", () => {
  assert.equal(createMarketingCampaignDraft(validDraft({ channels: ["unknown_provider"] })).ok, false);
  assert.equal(createMarketingCampaignDraft(validDraft({ objective: "matchmaking_conversion" })).ok, false);
  assert.equal(createMarketingCampaignDraft(validDraft({ markets: ["Uganda"] })).ok, false);
});

test("rejects invalid time windows, destinations and budget bounds", () => {
  assert.equal(createMarketingCampaignDraft(validDraft({ endAt: "2026-12-31T00:00:00.000Z" })).ok, false);
  assert.equal(createMarketingCampaignDraft(validDraft({ destinationUrl: "http://ammbureau.com" })).ok, false);
  assert.equal(createMarketingCampaignDraft(validDraft({ destinationUrl: "https://user:pass@ammbureau.com" })).ok, false);
  assert.equal(createMarketingCampaignDraft(validDraft({ dailyBudgetMinor: 100001 })).ok, false);
  assert.equal(createMarketingCampaignDraft(validDraft({ totalBudgetMinor: 1.5 })).ok, false);
});

test("rejects sparse arrays, accessors, custom prototypes and extra properties", () => {
  const sparse = [];
  sparse.length = 1;
  assert.equal(createMarketingCampaignDraft(validDraft({ markets: sparse })).ok, false);

  let getterCalls = 0;
  const accessor = { kind: "market" };
  Object.defineProperty(accessor, "value", { enumerable: true, get() { getterCalls += 1; return "UG"; } });
  assert.equal(createMarketingCampaignDraft(validDraft({ audienceSegments: [accessor] })).ok, false);
  assert.equal(getterCalls, 0);

  const customPrototype = Object.assign(Object.create({ injected: true }), validDraft());
  assert.equal(createMarketingCampaignDraft(customPrototype).ok, false);

  const proxy = new Proxy(validDraft(), { ownKeys() { throw new Error("hostile trap"); } });
  assert.equal(createMarketingCampaignDraft(proxy).ok, false);
});

test("rejects duplicate aggregate dimensions and malformed currency", () => {
  assert.equal(createMarketingCampaignDraft(validDraft({ markets: ["UG", "UG"] })).ok, false);
  assert.equal(createMarketingCampaignDraft(validDraft({ currency: "usd" })).ok, false);
});


test("snapshots campaign arrays without invoking Proxy get traps", () => {
  let getCalls = 0;
  const markets = new Proxy(["UG", "GB"], {
    get(target, property, receiver) {
      getCalls += 1;
      return Reflect.get(target, property, receiver);
    },
  });
  const result = createMarketingCampaignDraft(validDraft({ markets }));
  assert.equal(result.ok, true);
  assert.deepEqual(result.campaign.markets, ["UG", "GB"]);
  assert.equal(getCalls, 0);
});

test("rejects hostile and revoked campaign array proxies without leaking reflection errors", () => {
  const hostile = new Proxy(["UG"], {
    ownKeys() { throw new Error("hostile array ownKeys"); },
  });
  assert.deepEqual(
    createMarketingCampaignDraft(validDraft({ markets: hostile })),
    { ok: false, code: "invalid_record_shape" },
  );

  const revoked = Proxy.revocable(["website"], {});
  revoked.revoke();
  assert.deepEqual(
    createMarketingCampaignDraft(validDraft({ channels: revoked.proxy })),
    { ok: false, code: "invalid_record_shape" },
  );
});

test("rejects campaign arrays with out-of-range numeric properties", () => {
  const malformed = ["UG"];
  malformed.extra = "GB";
  assert.equal(createMarketingCampaignDraft(validDraft({ markets: malformed })).ok, false);
});


test("rejects campaign arrays whose prototype reflection trap throws", () => {
  const hostile = new Proxy(["UG"], {
    getPrototypeOf() { throw new Error("hostile array prototype trap"); },
  });
  assert.deepEqual(
    createMarketingCampaignDraft(validDraft({ markets: hostile })),
    { ok: false, code: "invalid_record_shape" },
  );
});

test("rejects campaign arrays whose own-descriptor reflection trap throws", () => {
  const hostile = new Proxy(["UG"], {
    getOwnPropertyDescriptor() { throw new Error("hostile array descriptor trap"); },
  });
  assert.deepEqual(
    createMarketingCampaignDraft(validDraft({ markets: hostile })),
    { ok: false, code: "invalid_record_shape" },
  );
});


test("rejects non-string campaign currencies without invoking coercion hooks", () => {
  let coercionCalls = 0;
  const currency = {
    toString() { coercionCalls += 1; throw new Error("currency coercion must not run"); },
  };
  assert.deepEqual(
    createMarketingCampaignDraft(validDraft({ currency })),
    { ok: false, code: "invalid_currency" },
  );
  assert.equal(coercionCalls, 0);
});
