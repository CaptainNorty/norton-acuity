import { Component } from '@angular/core';
import { IonContent } from '@ionic/angular/standalone';
import { BlogPostCardComponent } from './blog-post-card/blog-post-card.component';
import { FooterComponent } from '../footer/footer.component';
import { BLOG_POSTS, BlogPostMeta } from './blog-post-registry';

@Component({
    selector: 'app-blog',
    templateUrl: './blog.page.html',
    styleUrl: './blog.page.scss',
    standalone: true,
    imports: [IonContent, BlogPostCardComponent, FooterComponent]
})
export class BlogPage {
    posts: BlogPostMeta[] = BLOG_POSTS;
}
