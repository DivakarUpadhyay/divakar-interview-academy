## [Beginner|High] What is the difference between a user control and a custom control in ASP.NET?

User control (.ascx): created with markup + code-behind, easy to build, reusable only within the same web application (the .ascx file must be present), limited design-time support. Custom server control: a compiled class deriving from `Control`/`WebControl`/`CompositeControl` that renders its own HTML; reusable across applications via a DLL, can be added to the Toolbox with designer support, more effort to build.

## [Beginner|High] What is a custom HTML helper in MVC and how do you create one?

An extension method on `HtmlHelper` (or `HtmlHelper<TModel>`) returning `MvcHtmlString`/`IHtmlContent` that generates reusable markup, e.g. `@Html.Money(total)`. Build HTML with `TagBuilder` (which encodes text), import the namespace in `Views/web.config` (MVC 5) or `_ViewImports.cshtml` (Core).

## [Beginner|High] What are tag helpers? How do they differ from HTML helpers?

Tag helpers are classes that process HTML elements/attributes in Razor (`<input asp-for="Name">`, custom `<money amount="...">`), producing HTML on the server. They look like HTML (designer-friendly, attribute IntelliSense) versus HTML helpers which are C# method calls (`@Html.TextBoxFor(...)`). Tag helpers exist only in ASP.NET Core; both can be mixed.

## [Intermediate|High] View component vs partial view?

A partial view renders markup with data provided by the caller; a view component is a class with its own logic and dependencies (constructor injection, async `InvokeAsync`) plus a view: for widgets that fetch their own data (cart summary, navigation menu). View components replace MVC 5 child actions and are lighter than a full controller action.

## [Intermediate|High] How do you create a reusable Blazor component? How does a child notify a parent?

Create a `.razor` file with markup and an `@code` block; expose inputs as `[Parameter]` properties, content slots as `RenderFragment` (`ChildContent`, templates `RenderFragment<T>`), and notify the parent through `[Parameter] EventCallback`/`EventCallback<T>` invoked with `InvokeAsync`, which also triggers the parent's re-render. For two-way binding expose `Value` + `ValueChanged`.

## [Intermediate|Medium] How do you keep a custom Web Forms control's property value across postbacks?

Store it in `ViewState` in the property getter/setter (`ViewState["Amount"]`), which is saved and restored automatically; for essential state that must work even with ViewState disabled use ControlState (`RegisterRequiresControlState`, `SaveControlState/LoadControlState`). Child controls of composite controls must be recreated in `CreateChildControls` on every request.

## [Intermediate|Medium] What is a Razor Class Library?

A class library project that contains Razor views, Razor Pages, view components, tag helpers, Blazor components and static web assets, which other ASP.NET Core apps reference (project or NuGet). It lets teams share UI (layouts, admin areas, component kits) across applications; static files are served from `_content/{LibraryName}/`.

## [Advanced|Medium] What are dependency properties in WPF and why do custom controls use them?

Properties registered with the WPF property system (`DependencyProperty.Register`) whose values can come from bindings, styles, templates, animations and inheritance, with change notifications and default values. Custom controls expose their public properties as dependency properties so consumers can data-bind and style them.

## [Advanced|Medium] How do you test UI components?

Blazor: bUnit renders components in memory, sets parameters, triggers events and asserts markup/callbacks. Tag helpers: unit test `Process` with fake `TagHelperContext`/`TagHelperOutput`. View components: unit test `InvokeAsync` results with mocked services. Web Forms controls: test logic extracted from the control; render tests via `HtmlTextWriter`. End-to-end: Playwright/Selenium.

## [Beginner|Medium] What is the difference between Control, WebControl and CompositeControl in Web Forms?

`Control` is the base of all server controls: no styling properties; you override `Render` and write all HTML. `WebControl` adds common style properties (CssClass, Style, Font, Enabled) and a tag-rendering model (`TagKey`, `AddAttributesToRender`, `RenderContents`). `CompositeControl` builds its UI from child controls in `CreateChildControls` (reusing TextBoxes, Buttons, validators) and handles naming and child-control lifetime for you.

## [Intermediate|Medium] How do you make a Blazor component support two-way binding with @bind-Value?

Expose a `[Parameter] public T Value` and a `[Parameter] public EventCallback<T> ValueChanged` (optionally `ValueExpression` for validation). When the component's internal value changes, call `await ValueChanged.InvokeAsync(newValue)`. The parent can then write `<MyInput @bind-Value="model.Name" />`, which Blazor expands to Value + ValueChanged.

## [Intermediate|Medium] What are display and editor templates in MVC?

Razor partials placed in `Views/Shared/DisplayTemplates` or `EditorTemplates` (or per controller) named after a type (`DateTime.cshtml`, `Money.cshtml`) or selected with `[UIHint("Money")]`. `Html.DisplayFor`/`EditorFor` automatically use them, so every property of that type renders consistently across the site: a lightweight way to build reusable UI without code.

## [Intermediate|Medium] How do you share UI components across several ASP.NET Core applications?

Put them in a Razor Class Library: views, partials, view components, tag helpers, Blazor components and static assets, and reference it as a project or publish it as an internal NuGet package with semantic versioning. Consumers add `@addTagHelper` / `@using` in `_ViewImports`, and static files are available under `_content/{LibraryName}/`.

## [Scenario|High] Twenty MVC pages repeat the same "price with discount badge" markup with slight differences. What do you build?

In ASP.NET Core: a tag helper (`<price amount=".." discount="..">`) if it only needs values passed in, or a partial view/display template for richer markup; a view component if it must fetch data (e.g. live offers). In MVC 5: a custom HTML helper or a display template with `[UIHint]`. Centralising fixes formatting bugs once and keeps pages consistent.

## [Scenario|Medium] A dynamically created custom control in Web Forms loses its value and its Click event doesn't fire. Why?

Its child controls aren't recreated early enough or with the same IDs on postback, so ViewState and posted data can't be applied and the event source isn't found. Create children in `CreateChildControls` (called via `EnsureChildControls`) on every request, implement `INamingContainer`, and add dynamic instances of the control in `Page_Init`/`PreInit`, not inside `if (!IsPostBack)`.

## [Scenario|Medium] A Blazor grid component with 5,000 rows makes the page slow. How do you improve it?

Virtualize rows (`<Virtualize>` component) or page server-side, add `@key` to row elements, avoid re-rendering the whole grid on every change (`ShouldRender`, immutable parameters, split into smaller components), avoid heavy work in `OnParametersSet`, and use QuickGrid or a component library's optimised grid.
