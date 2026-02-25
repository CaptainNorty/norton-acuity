# Help Articles Feature — Implementation Prompt

You need to implement a **Help Articles** feature in this Angular/Ionic application. This feature allows users to browse a list of help articles and read individual articles rendered from Markdown files. Below is the exact architecture, file structure, and code patterns to follow.

---

## Overview

The system works like this:

1. **Markdown files** live in `src/assets/help-articles/` — each file is a standalone help article written in Markdown (e.g., `getting-started.md`, `billing-faq.md`).
2. A **registry file** (`help-article-registry.ts`) holds metadata for every article: slug, title, and a brief description.
3. A **service** (`help-article.service.ts`) uses Angular's `HttpClient` to fetch the raw Markdown file from the assets folder.
4. The **`marked`** npm package parses the Markdown string into HTML via `marked.parse(md) as string`.
5. Three components handle the UI:
   - **`help-article-list`** — the list page showing all available help articles as cards
   - **`help-article-card`** — a presentational card component displaying the article name and brief description
   - **`help-article.page`** — the detail page that fetches, parses, and renders a single help article

---

## Step 1: Install the `marked` package

```bash
npm install marked
```

This is the only additional dependency needed. It provides the `marked.parse()` function to convert Markdown to HTML.

---

## Step 2: Create Markdown files in assets

Create the directory `src/assets/help-articles/`. Each help article is a `.md` file named by its slug.

**Example:** `src/assets/help-articles/getting-started.md`

```md
## Welcome

This guide will walk you through the basics of getting started with the platform.

### Creating your account

1. Click "Sign Up" on the homepage
2. Enter your email and create a password
3. Verify your email address

### Navigating the dashboard

Once logged in, you'll see the main dashboard with...
```

The slug used in the registry must exactly match the filename (minus `.md`). So a slug of `getting-started` maps to the file `src/assets/help-articles/getting-started.md`.

You can use standard Markdown (headings, lists, code blocks, bold, italic, links, etc.) and even embed raw HTML with custom CSS classes if you want styled callout blocks.

---

## Step 3: Create the Help Article Registry

**File:** `src/app/help-articles/help-article-registry.ts`

```typescript
export interface HelpArticleMeta {
  slug: string;
  title: string;
  description: string;
}

export const HELP_ARTICLES: HelpArticleMeta[] = [
  {
    slug: 'getting-started',
    title: 'Getting Started',
    description: 'Learn how to create your account and navigate the platform.',
  },
  // Add more articles here. Each entry must have a corresponding .md file
  // in src/assets/help-articles/ with a filename matching the slug.
];
```

**Key points:**
- `slug` — used for routing (`/help/:slug`) and to resolve the Markdown file path (`assets/help-articles/${slug}.md`)
- `title` — displayed on the card and the detail page header
- `description` — a brief summary shown on the card in the list view
- This is a static array. To add a new help article, you add an entry here and create the corresponding `.md` file.

---

## Step 4: Create the Help Article Service

**File:** `src/app/help-articles/help-article.service.ts`

```typescript
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class HelpArticleService {
  constructor(private http: HttpClient) {}

  getArticleMarkdown(slug: string): Observable<string> {
    return this.http.get(`assets/help-articles/${slug}.md`, { responseType: 'text' });
  }
}
```

**Key points:**
- `providedIn: 'root'` makes it a singleton available app-wide without needing to add it to a module's providers.
- `responseType: 'text'` is critical — without it, HttpClient will try to parse the response as JSON and fail.
- The method returns an `Observable<string>` containing the raw Markdown content.

---

## Step 5: Create the `help-article-card` component

This is a presentational component that displays an article's title and description, and navigates to the detail page on click.

**File:** `src/app/help-articles/help-article-card/help-article-card.component.ts`

```typescript
import { Component, Input } from '@angular/core';
import { Router } from '@angular/router';
import { HelpArticleMeta } from '../help-article-registry';

@Component({
  selector: 'app-help-article-card',
  templateUrl: './help-article-card.component.html',
  styleUrl: './help-article-card.component.scss',
  standalone: true,
})
export class HelpArticleCardComponent {
  @Input() article!: HelpArticleMeta;

  constructor(private router: Router) {}

  navigate() {
    this.router.navigate(['/help', this.article.slug]);
  }
}
```

**File:** `src/app/help-articles/help-article-card/help-article-card.component.html`

```html
<div class="card" (click)="navigate()">
  <h3 class="card__title">{{ article.title }}</h3>
  <p class="card__description">{{ article.description }}</p>
</div>
```

**File:** `src/app/help-articles/help-article-card/help-article-card.component.scss`

```scss
.card {
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  padding: 24px;
  cursor: pointer;
  transition: transform 0.15s ease, box-shadow 0.15s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  }

  &__title {
    margin: 0 0 12px 0;
    font-size: 1.1rem;
    font-weight: 600;
  }

  &__description {
    margin: 0;
    font-size: 0.9rem;
    color: #666;
    line-height: 1.5;
  }
}
```

**Key points:**
- Standalone component — no NgModule needed.
- Receives article metadata via `@Input()`.
- On click, navigates to `/help/:slug` using Angular Router.

---

## Step 6: Create the `help-article-list` component

This is the list page that displays all available help articles.

**File:** `src/app/help-articles/help-article-list/help-article-list.component.ts`

```typescript
import { Component } from '@angular/core';
import { IonContent } from '@ionic/angular/standalone';
import { HelpArticleCardComponent } from '../help-article-card/help-article-card.component';
import { HELP_ARTICLES, HelpArticleMeta } from '../help-article-registry';

@Component({
  selector: 'app-help-article-list',
  templateUrl: './help-article-list.component.html',
  styleUrl: './help-article-list.component.scss',
  standalone: true,
  imports: [IonContent, HelpArticleCardComponent],
})
export class HelpArticleListComponent {
  articles: HelpArticleMeta[] = HELP_ARTICLES;
}
```

**File:** `src/app/help-articles/help-article-list/help-article-list.component.html`

```html
<ion-content [fullscreen]="true">
  <div class="help-list">
    <h1 class="help-list__title">Help Articles</h1>
    <div class="help-list__grid">
      @for (article of articles; track article.slug) {
        <app-help-article-card [article]="article"></app-help-article-card>
      }
    </div>
  </div>
</ion-content>
```

**File:** `src/app/help-articles/help-article-list/help-article-list.component.scss`

```scss
.help-list {
  max-width: 1200px;
  margin: 0 auto;
  padding: 40px 24px;

  &__title {
    margin: 0 0 32px 0;
    font-size: 2rem;
    font-weight: 700;
  }

  &__grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 24px;

    @media (max-width: 1024px) {
      grid-template-columns: repeat(2, 1fr);
    }

    @media (max-width: 640px) {
      grid-template-columns: 1fr;
    }
  }
}
```

**Key points:**
- Imports `HELP_ARTICLES` directly from the registry — no HTTP call needed for the list.
- Uses Angular's `@for` control flow syntax with `track article.slug`.
- Responsive grid: 3 columns on desktop, 2 on tablet, 1 on mobile.

---

## Step 7: Create the `help-article.page` component

This is the detail page that fetches, parses, and renders a single help article.

**File:** `src/app/help-articles/help-article-page/help-article.page.ts`

```typescript
import { Component, OnInit, ViewEncapsulation } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { IonContent } from '@ionic/angular/standalone';
import { HelpArticleService } from '../help-article.service';
import { HELP_ARTICLES, HelpArticleMeta } from '../help-article-registry';
import { marked } from 'marked';

@Component({
  selector: 'app-help-article-page',
  templateUrl: './help-article.page.html',
  styleUrl: './help-article.page.scss',
  standalone: true,
  imports: [IonContent],
  encapsulation: ViewEncapsulation.None,
})
export class HelpArticlePage implements OnInit {
  article: HelpArticleMeta | undefined;
  contentHtml = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private helpArticleService: HelpArticleService,
  ) {}

  ngOnInit() {
    const slug = this.route.snapshot.paramMap.get('slug');
    this.article = HELP_ARTICLES.find((a) => a.slug === slug);

    if (!this.article) {
      this.router.navigate(['/help']);
      return;
    }

    this.helpArticleService.getArticleMarkdown(this.article.slug).subscribe({
      next: (md) => {
        this.contentHtml = marked.parse(md) as string;
      },
      error: () => {
        this.router.navigate(['/help']);
      },
    });
  }

  goBack() {
    this.router.navigate(['/help']);
  }
}
```

**File:** `src/app/help-articles/help-article-page/help-article.page.html`

```html
<ion-content [fullscreen]="true">
  @if (article) {
    <div class="help-article">
      <div class="help-article__header">
        <button class="help-article__back" (click)="goBack()">&larr; Back to Help Articles</button>
        <h1 class="help-article__title">{{ article.title }}</h1>
      </div>
      <div class="help-article__content" [innerHTML]="contentHtml"></div>
    </div>
  }
</ion-content>
```

**File:** `src/app/help-articles/help-article-page/help-article.page.scss`

```scss
.help-article {
  max-width: 800px;
  margin: 0 auto;
  padding: 40px 24px;

  &__header {
    margin-bottom: 32px;
  }

  &__back {
    background: none;
    border: none;
    font-size: 0.85rem;
    color: #666;
    cursor: pointer;
    padding: 0;
    margin-bottom: 16px;

    &:hover {
      color: #000;
    }
  }

  &__title {
    margin: 0;
    font-size: 2rem;
    font-weight: 700;
  }

  // Styles for the rendered Markdown HTML content.
  // ViewEncapsulation.None is required on the component for these to apply
  // to the dynamically inserted [innerHTML] content.
  &__content {
    line-height: 1.75;
    font-size: 0.95rem;

    h1, h2, h3, h4, h5, h6 {
      margin-top: 2em;
      margin-bottom: 0.75em;
      font-weight: 600;
    }

    h2 {
      font-size: 1.5rem;
      border-bottom: 1px solid #e5e5e5;
      padding-bottom: 8px;
    }

    h3 {
      font-size: 1.2rem;
    }

    p {
      margin: 0 0 1em 0;
    }

    ul, ol {
      margin: 0 0 1em 0;
      padding-left: 24px;
    }

    li {
      margin-bottom: 0.4em;
    }

    code {
      background: #f5f5f5;
      padding: 2px 6px;
      border-radius: 3px;
      font-size: 0.9em;
    }

    pre {
      background: #f5f5f5;
      padding: 16px;
      overflow-x: auto;
      margin: 0 0 1em 0;

      code {
        background: none;
        padding: 0;
      }
    }

    blockquote {
      border-left: 3px solid #2563eb;
      margin: 0 0 1em 0;
      padding: 8px 16px;
      color: #555;
      font-style: italic;
    }

    hr {
      border: none;
      border-top: 1px solid #e5e5e5;
      margin: 2em 0;
    }

    a {
      color: #2563eb;
      text-decoration: none;

      &:hover {
        text-decoration: underline;
      }
    }
  }
}
```

**Critical implementation details:**

1. **`ViewEncapsulation.None`** — This is required. Without it, Angular's default view encapsulation scopes all CSS to the component's own template elements. Since the Markdown HTML is injected dynamically via `[innerHTML]`, Angular's encapsulation attributes won't be applied to those elements, and none of the `&__content` child selectors will match. Setting encapsulation to `None` makes the styles global so they apply to the injected HTML.

2. **`marked.parse(md) as string`** — The `marked.parse()` function can return either a `string` or a `Promise<string>`. When used synchronously (the default, with no async extensions), it returns a string. The `as string` cast tells TypeScript this is the synchronous case.

3. **`[innerHTML]="contentHtml"`** — Angular's built-in sanitization will automatically strip potentially dangerous elements (like `<script>` tags) from the HTML before inserting it into the DOM. This is safe for rendering Markdown-generated HTML.

4. **Route parameter** — The slug is extracted via `this.route.snapshot.paramMap.get('slug')`. Make sure the route parameter name in your routes file matches (`:slug`).

---

## Step 8: Add routes

In your `app.routes.ts` (or wherever your routes are configured), add:

```typescript
{
  path: 'help',
  loadComponent: () =>
    import('./help-articles/help-article-list/help-article-list.component').then(
      (m) => m.HelpArticleListComponent
    ),
},
{
  path: 'help/:slug',
  loadComponent: () =>
    import('./help-articles/help-article-page/help-article.page').then(
      (m) => m.HelpArticlePage
    ),
},
```

**Key points:**
- Both routes use lazy loading (`loadComponent` with dynamic `import()`).
- The list route is `/help` and the detail route is `/help/:slug`.
- The `:slug` parameter name must match what you use in `this.route.snapshot.paramMap.get('slug')` in the detail component.

---

## File Structure Summary

```
src/
├── assets/
│   └── help-articles/
│       ├── getting-started.md
│       └── billing-faq.md          (one .md file per article)
└── app/
    └── help-articles/
        ├── help-article-registry.ts        (metadata: slug, title, description)
        ├── help-article.service.ts         (HttpClient fetches .md files)
        ├── help-article-card/
        │   ├── help-article-card.component.ts
        │   ├── help-article-card.component.html
        │   └── help-article-card.component.scss
        ├── help-article-list/
        │   ├── help-article-list.component.ts
        │   ├── help-article-list.component.html
        │   └── help-article-list.component.scss
        └── help-article-page/
            ├── help-article.page.ts
            ├── help-article.page.html
            └── help-article.page.scss
```

---

## Data Flow Recap

1. **List view** (`/help`): `HelpArticleListComponent` imports `HELP_ARTICLES` from the registry and renders a `HelpArticleCardComponent` for each entry.
2. **User clicks a card**: `HelpArticleCardComponent.navigate()` calls `router.navigate(['/help', article.slug])`.
3. **Detail view** (`/help/:slug`): `HelpArticlePage` extracts the slug from the route, looks up the article in `HELP_ARTICLES`, calls `helpArticleService.getArticleMarkdown(slug)` which makes an HTTP GET to `assets/help-articles/{slug}.md` with `responseType: 'text'`.
4. **Markdown parsing**: On the Observable's `next` callback, the raw Markdown string is parsed via `marked.parse(md) as string` and stored in `contentHtml`.
5. **Rendering**: The template binds `contentHtml` to `[innerHTML]` on a div, which renders the parsed HTML. `ViewEncapsulation.None` ensures the component's SCSS styles apply to the injected content.
6. **Error handling**: If the article slug isn't found in the registry or the Markdown file fetch fails, the user is redirected back to `/help`.

---

## Adding a New Help Article

To add a new help article:

1. Create the Markdown file: `src/assets/help-articles/your-slug.md`
2. Add an entry to `HELP_ARTICLES` in `help-article-registry.ts`:
   ```typescript
   {
     slug: 'your-slug',
     title: 'Your Article Title',
     description: 'A brief description shown on the card.',
   },
   ```

That's it. No other files need to change.
