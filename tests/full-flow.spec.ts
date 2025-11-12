import {test,expect} from "@playwright/test";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
test('file upload', async({page})=>{
    await page.goto('https://the-internet.herokuapp.com/upload');
   const abs = "C:/Users/GRACE/Desktop/earth blend.org.blend";

    await page.setInputFiles('#file-upload', abs)
    await expect(page.locator('#file-upload')).toHaveValue('earth.blend')
})