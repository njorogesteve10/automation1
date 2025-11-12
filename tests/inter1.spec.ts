import {test,expect} from "@playwright/test";
import fs from 'fs';
import Papa from 'papaparse';

const froms = fs.readFileSync('data.csv', 'utf-8');
const parsed = Papa.parse(froms,{header:true}).data;

function getYesterdayString(){
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate()-1);
  return yesterday.toISOString().split('T')[0];
}
async function fillForm(page,record){
  const {
    fname = '',
    lname = '',
    email = '',
    phone = '',
    address1 = '',
    address2 = '',
    state = '',
    postalcode = '',
    message = '',
  } = record;

await test.step('fillform validation', async()=>{
  await page.fill('input#firstname', fname);
await page.fill('input#lasttname', lname);
await page.fill('#email', email);
// Targets the <select> element inside the parent with the label
await page.locator('.field:has-text("Country code") select')
          .selectOption({ label: 'Kenya (+254)' });

await page.fill('#Phno', phone);
await page.fill('#Addl1', address1);
await page.fill('#Addl2', address2);
await page.fill('#state', state);
await page.fill('#postalcode', postalcode);
await page.fill('#Date', getYesterdayString());
await page.check('#male');
await page.getByRole('checkbox', { name: 'I agree to the terms and conditions' }).check();

})
}

test.describe('mi prime', async() =>{
  for (const record of parsed){
 test(`where you gu - ${record.fname || record.email || 'unknown'}`, async({page},testInfo)=>{
    test.setTimeout(180000);
    await test.step('head here', async()=>{
      await page.goto('https://letcode.in/forms');
    })
    await fillForm(page,record);

  await test.step('submit the form', async()=>{
    await page.getByRole('button',{name:'Submit'}).click();
  })
  await test.step('Take screenshot after filling form', async () => {
    const path = `screenshots/${testInfo.title.replace(/\s+/g, '_')}_filled.png`;
    await page.screenshot({ path, fullPage: true });
  });
  // await test.step('validate response', async()=>{
  //   const alertmessage = await page.locator('notification').textContent().catch(()=>'')
  //  const issuccess = alertmessage?.includes('Success') || alertmessage?.includes('Thank');
  //  const sensimin = record.expected?.toLowerCase() || '';
  // try {
  //   if(sensimin.includes('Success')){
  //    expect(issuccess, 'expected success got whatever').toBeTruthy()
  //   }else{
  //     expect(issuccess, 'expected failure for Success').toBeFalsy()
  //   }
  // } catch (error) {
  //   const path = `screenshot/failure${testInfo.title.replace('/\s+\g', '_')}.png`
  //   await page.screenshot({path,fullPage:true});
  //   throw error;
  // }
  // })
})
}
});
