import {test,expect} from "@playwright/test";

test('multiple tests', async({page})=>{
    await page.goto('https://parabank.parasoft.com');
    await page.locator('input.input').first().fill('john');
    await page.locator('input.input').nth(1).fill('demo');
    await page.locator('input.button').click();
})

test('registration process', async({page})=>{
    await page.goto('https://parabank.parasoft.com');
    await page.getByText('Register').click()
    await page.locator('input.input').first().fill('john');
    await page.locator('input.input').nth(1).fill('demo');
    await page.getByRole("button", {name:'Login'})
})
test('my traits', async({page})=>{
    await page.goto('https://parabank.parasoft.com');
    await page.getByText('Forgot login info?').click()
    await expect(page).toHaveTitle('ParaBank | Customer Lookup')
})
