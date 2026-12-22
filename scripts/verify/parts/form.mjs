// The contact form (Phase 8), on a phone. Every message the checks send
// fills in the honeypot, so the server drops it as spam: running verify
// never emails anyone, even against a deployment with Resend set up.
import { BASE, LAYOUTS, resize } from "../common.mjs";

const STATE = `(() => {
  const q = (s) => document.querySelector(s);
  const field = (id) => {
    const el = q("#contact-" + id);
    return el && { value: el.value, invalid: el.getAttribute("aria-invalid") === "true",
      error: q("#contact-" + id + "-error")?.textContent ?? null, labelled: el.labels.length === 1 };
  };
  return {
    name: field("name"), email: field("email"), message: field("message"),
    notice: q("[role=status]")?.textContent ?? null,
    button: q("form button[type=submit]")?.textContent ?? null,
    busy: q("form button[type=submit]")?.getAttribute("aria-disabled") === "true",
    heading: q("main h3[tabindex]")?.textContent ?? null,
    focus: document.activeElement?.id || document.activeElement?.tagName.toLowerCase(),
  };
})()`;

export async function form({ check, open }) {
  await scripted(await open(), check);
  await plain(await open(), check);
}

async function scripted(page, check) {
  await resize(page, LAYOUTS[360]);
  const posts = [];
  page.on("Network.requestWillBeSent", ({ request }) => {
    if (request.method === "POST") posts.push(request.url);
  });
  await page.send("Network.enable");
  const network = (conditions) =>
    page.send("Network.emulateNetworkConditions", {
      offline: false,
      latency: 0,
      downloadThroughput: -1,
      uploadThroughput: -1,
      ...conditions,
    });
  const waitFor = async (expression, timeout = 4000) => {
    for (let waited = 0; waited < timeout; waited += 100) {
      if (await page.eval(`Boolean(${expression})`)) return;
      await page.wait(100);
    }
  };
  const state = () => page.eval(STATE);
  const fill = async (name, email, message) => {
    for (const [id, text] of [
      ["name", name],
      ["email", email],
      ["message", message],
    ]) {
      await page.eval(`document.querySelector("#contact-${id}").focus()`);
      await page.type(text);
    }
    await page.eval(
      `document.querySelector("#contact-website").value = "verify"`,
    );
  };

  await page.goto(BASE + "/contact", 600);
  const blank = await state();
  const trap = await page.eval(`(() => {
    // The wrapper clips the field, so its box is what anyone can see.
    // Its layout size, not its drawn one, which transforms can change
    // while the page is born.
    const el = document.querySelector("#contact-website");
    const wrapper = el.closest("[aria-hidden=true]");
    const clipped = wrapper && getComputedStyle(wrapper).overflow === "hidden";
    return { hidden: Boolean(wrapper), size: clipped ? wrapper.offsetWidth * wrapper.offsetHeight : Infinity, tab: el.tabIndex };
  })()`);
  check(
    "every contact field has a label; the honeypot is hidden from everyone",
    blank.name.labelled &&
      blank.email.labelled &&
      blank.message.labelled &&
      trap.hidden &&
      trap.size <= 1 &&
      trap.tab === -1,
    JSON.stringify(trap),
  );

  await page.click("form button[type=submit]");
  await page.wait(150);
  const empty = await state();
  check(
    "the browser rejects an empty form without a request, and focuses the first field",
    empty.name.invalid &&
      empty.email.invalid &&
      empty.message.invalid &&
      empty.focus === "contact-name" &&
      posts.length === 0,
    `${empty.focus}, ${posts.length} posts`,
  );

  await page.type("Ada");
  await page.wait(80);
  check(
    "an error clears as soon as its field is fixed",
    !(await state()).name.invalid,
  );

  await page.eval(`document.querySelector("#contact-name").value = ""`);
  await fill("Ada", "ada@example.com", "A message from npm run verify.");
  await network({ latency: 1200 });
  await page.click("form button[type=submit]");
  await page.wait(150);
  const transmitting = await state();
  check(
    "while sending, the button says so and ignores more presses",
    transmitting.button === "Sending" && transmitting.busy,
    JSON.stringify(transmitting.button),
  );
  await waitFor(`document.querySelector("main h3[tabindex]")`);
  await network({});
  const received = await state();
  check(
    "a sent message shows the confirmation, with focus on it",
    received.heading === "Message sent" &&
      received.focus === "h3" &&
      posts.length === 1,
    `${received.heading}, focus ${received.focus}, ${posts.length} posts`,
  );

  await page.click("main a[href='/contact']");
  await page.wait(200);
  const again = await state();
  check(
    "Send another message gives a blank form, focused",
    again.name?.value === "" &&
      again.message?.value === "" &&
      again.focus === "contact-name",
    again.focus,
  );

  await fill("Ada", "ada@example.com", "A message sent while offline.");
  await network({ offline: true });
  await page.click("form button[type=submit]");
  await waitFor(
    `document.querySelector("[role=status]").textContent.includes("not sent")`,
  );
  await network({});
  const failed = await state();
  check(
    "a dropped connection shows the failure and keeps the message",
    failed.notice?.includes("Your message was not sent") &&
      failed.message?.value === "A message sent while offline.",
    failed.notice,
  );
}

/** Without JavaScript the browser posts the form itself, so the server's
 *  own check is the only one. */
async function plain(page, check) {
  await resize(page, LAYOUTS[360]);
  await page.send("Emulation.setScriptExecutionDisabled", { value: true });
  await page.goto(BASE + "/contact", 300);
  const post = async (values) => {
    await page.eval(`(() => {
      const values = ${JSON.stringify(values)};
      for (const [id, value] of Object.entries(values)) document.querySelector("#contact-" + id).value = value;
      document.querySelector("form[aria-label]").requestSubmit();
    })()`);
    await page.wait(300);
    for (let i = 0; i < 40; i++) {
      try {
        if (await page.eval(`document.readyState === "complete"`)) break;
      } catch {
        // Still loading.
      }
      await page.wait(100);
    }
  };
  const state = () =>
    page.eval(`(() => ({
      email: document.querySelector("#contact-email")?.value ?? null,
      emailError: document.querySelector("#contact-email-error")?.textContent ?? null,
      messageError: document.querySelector("#contact-message-error")?.textContent ?? null,
      heading: document.querySelector("main h3[tabindex]")?.textContent ?? null,
    }))()`);

  await post({ name: "Ada", email: "not-an-email", message: "Short" });
  const rejected = await state();
  check(
    "the server rejects invalid input and keeps what was typed",
    rejected.email === "not-an-email" &&
      Boolean(rejected.emailError) &&
      Boolean(rejected.messageError),
    `${rejected.emailError} / ${rejected.messageError}`,
  );

  await post({
    email: "ada@example.com",
    message: "A message from npm run verify, without JavaScript.",
    website: "verify",
  });
  check(
    "without JavaScript the form still sends",
    (await state()).heading === "Message sent",
  );
}
