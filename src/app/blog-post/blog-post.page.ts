import { Component, OnInit, ViewEncapsulation } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { IonContent } from '@ionic/angular/standalone';
import { FooterComponent } from '../footer/footer.component';
import { BlogService } from '../blog/blog.service';
import { BLOG_POSTS, BlogPostMeta } from '../blog/blog-post-registry';
import { marked } from 'marked';

@Component({
    selector: 'app-blog-post',
    templateUrl: './blog-post.page.html',
    styleUrl: './blog-post.page.scss',
    standalone: true,
    imports: [IonContent, FooterComponent],
    encapsulation: ViewEncapsulation.None,
})
export class BlogPostPage implements OnInit {
    post: BlogPostMeta | undefined;
    contentHtml = '';
    rawMarkdown = '';
    copied = false;

    constructor(
        private route: ActivatedRoute,
        private router: Router,
        private blogService: BlogService,
    ) {}

    ngOnInit() {
        const slug = this.route.snapshot.paramMap.get('id');
        this.post = BLOG_POSTS.find(p => p.slug === slug);

        if (!this.post) {
            this.router.navigate(['/blog']);
            return;
        }

        this.blogService.getPostMarkdown(this.post.slug).subscribe({
            next: (md) => {
                this.rawMarkdown = md;
                this.contentHtml = marked.parse(md) as string;
            },
            error: () => {
                this.router.navigate(['/blog']);
            },
        });
    }

    copyMarkdown() {
        navigator.clipboard.writeText(this.rawMarkdown).then(() => {
            this.copied = true;
            setTimeout(() => this.copied = false, 2000);
        });
    }

    goBack() {
        this.router.navigate(['/blog']);
    }
}
