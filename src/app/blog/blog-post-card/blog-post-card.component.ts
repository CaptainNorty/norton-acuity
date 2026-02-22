import { Component, Input } from '@angular/core';
import { Router } from '@angular/router';
import { BlogPostMeta } from '../blog-post-registry';

@Component({
  selector: 'app-blog-post-card',
  templateUrl: './blog-post-card.component.html',
  styleUrl: './blog-post-card.component.scss',
  standalone: true,
})
export class BlogPostCardComponent {
  @Input() post!: BlogPostMeta;

  constructor(private router: Router) {}

  navigate() {
    this.router.navigate(['/blog', this.post.slug]);
  }
}
