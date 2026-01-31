const { test, expect } = require('@playwright/test');

/* ================= CONFIG ================= */
const CONFIG = {
  url: 'https://www.swifttranslator.com/',
  timeouts: {
    pageLoad: 3000,
    translation: 4000
  }
};

/* ================= PAGE OBJECT ================= */
class TranslatorPage {
  constructor(page) {
    this.page = page;
    this.input = page.locator('textarea');
    this.output = page
      .locator('div.w-full.h-80.p-3.rounded-lg.ring-1.ring-slate-300.whitespace-pre-wrap')
      .first();
  }

  async navigate() {
    await this.page.goto(CONFIG.url);
    await this.page.waitForLoadState('networkidle');
    await this.page.waitForTimeout(CONFIG.timeouts.pageLoad);
  }

  async translate(text) {
    await this.input.fill('');
    await this.input.fill(text);

    await this.page.waitForFunction(
      el => el.textContent && el.textContent.trim().length > 0,
      this.output,
      { timeout: CONFIG.timeouts.translation }
    );

    return (await this.output.textContent()).trim();
  }
}

/* ================= TEST DATA ================= */

/* -------- 25 POSITIVE TEST CASES (Excel Pos_Fun_0001 – Pos_Fun_0025) -------- */
const POSITIVE_TESTS = [
  ['Pos_Fun_0001', 'mama gedhara yanavaa'],
  ['Pos_Fun_0002', 'mata bath oonee'],
  ['Pos_Fun_0003', 'api paasal yanavaa'],
  ['Pos_Fun_0004', 'oyaata kohomadha?'],
  ['Pos_Fun_0005', 'vahaama enna'],
  ['Pos_Fun_0006', 'suba udhaeesanak'],
  ['Pos_Fun_0007', 'ov eeka hari'],
  ['Pos_Fun_0008', 'mama iiyee gedhara giyaa'],
  ['Pos_Fun_0009', 'mama dhaen vaeda karanavaa'],
  ['Pos_Fun_0010', 'api heta gedhara yamu'],
  ['Pos_Fun_0011', 'mata eeka epaa'],
  ['Pos_Fun_0012', 'eyaalaa heta enavaa'],
  ['Pos_Fun_0013', 'poddak inna mama ennam'],
  ['Pos_Fun_0014', 'mata Zoom meeting ekak thiyennee'],
  ['Pos_Fun_0015', 'api Kandy yamu'],
  ['Pos_Fun_0016', 'supiri!'],
  ['Pos_Fun_0017', 'mata Rs. 500 oonee'],
  ['Pos_Fun_0018', 'vahina nisaa api yannee naee'],
  ['Pos_Fun_0019', 'oya enavaanam mama balan innavaa'],
  ['Pos_Fun_0020', 'traffic nisaa mama late vunee'],
  ['Pos_Fun_0021', 'oyaa kavaddha ennee?'],
  ['Pos_Fun_0022', 'issarahata yanna'],
  ['Pos_Fun_0023', 'ela langa yamu'],
  ['Pos_Fun_0024', 'api kaeema kanna yanavaa'],
  ['Pos_Fun_0025', 'mama heta office yanavaa eehindha mata adha raee kanna baee']
];

/* -------- 9 NEGATIVE TEST CASES (Excel Neg_Fun_0001 – Neg_Fun_0009) -------- */
const NEGATIVE_TESTS = [
  ['Neg_Fun_0001', 'mamagedharayanavaa'],
  ['Neg_Fun_0002', 'mata    bath   oonee'],
  ['Neg_Fun_0003', 'hetaapiyanavaa'],
  ['Neg_Fun_0004', 'api passee\nkathaa karamu'],
  ['Neg_Fun_0005', 'ela machan'],
  ['Neg_Fun_0006', 'adoo mokakkdha mee'],
  ['Neg_Fun_0007', 'mamaWhatsAppgiyaa'],
  ['Neg_Fun_0008', 'mata ASAP eeka oonee'],
  ['Neg_Fun_0009', 'oyaakohedhainnee']
];

/* ================= TEST SUITE ================= */
test.describe('SwiftTranslator Automation – IT23243880', () => {
  let translator;

  test.beforeEach(async ({ page }) => {
    translator = new TranslatorPage(page);
    await translator.navigate();
  });

  /* -------- POSITIVE FUNCTIONAL TESTS (25) -------- */
  test.describe('Positive Functional Tests', () => {
    for (const [tcId, input] of POSITIVE_TESTS) {
      test(tcId, async () => {
        const result = await translator.translate(input);

        // Excel expectation: "Correct Sinhala translation"
        expect(result).toMatch(/[අ-ෆ]/);
      });
    }
  });

  /* -------- NEGATIVE FUNCTIONAL TESTS (9) -------- */
  test.describe('Negative Functional Tests', () => {
    for (const [tcId, input] of NEGATIVE_TESTS) {
      test(tcId, async () => {
        const result = await translator.translate(input);

        // Excel expectation: system should not crash
        expect(result.length).toBeGreaterThan(0);
      });
    }
  });

  /* -------- UI TEST (1) -------- */
  test('Pos_UI_0001 – Real-time translation UI', async () => {
    await translator.input.pressSequentially('mama gedhara', { delay: 120 });
    await expect(translator.output).not.toBeEmpty();

    await translator.input.pressSequentially(' yanavaa', { delay: 120 });
    await expect(translator.output).toMatchText(/[අ-ෆ]/);
  });
});
