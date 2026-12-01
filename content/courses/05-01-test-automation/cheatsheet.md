## Pyramid & what to automate

Many unit → some API/integration → few UI. Automate regression, smoke, data-driven, API contracts; keep exploratory and usability manual.

## Selenium essentials

```csharp
driver.FindElement(By.CssSelector("[data-testid='save']")).Click();
new WebDriverWait(driver, TimeSpan.FromSeconds(10)).Until(d => d.FindElement(By.Id("ok")).Displayed);
new SelectElement(el).SelectByText("India");  driver.SwitchTo().Frame("pay");
```

## Playwright essentials

```csharp
await Page.GetByRole(AriaRole.Button, new() { Name = "Save" }).ClickAsync();
await Expect(Page.GetByText("Saved")).ToBeVisibleAsync();
await Page.RouteAsync("**/api/orders", r => r.FulfillAsync(new() { Json = new[] { new { id = 1 } } }));
```

## Framework checklist

POM/components · driver factory · config per env · explicit waits only · data via API · independent tests · parallel-safe · screenshots/traces on failure · reports · CI categories (smoke/regression).

## Flaky test fixes

Condition waits · stable locators · own data per test · mock unstable dependencies · quarantine + fix · retries only as a visible, temporary measure.
