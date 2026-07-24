# projectapp/sitemap.py

from django.contrib.sitemaps import Sitemap
from django.urls import reverse

from .models import Blog


class StaticSitemap(Sitemap):
    """Sitemap for all static pages with custom priority."""
    changefreq = "monthly"
    # Removed fixed priority = 0.5

    # Define a mapping of URL names to their required priority
    priority_map = {
        'projectapp:home': 1.0,  # Home is most important.docx]

        # Core Services (High Priority)
        'projectapp:services': 1.0,
        'projectapp:presentation_design': 0.9,
        'projectapp:graphics': 0.8,
        'projectapp:otherServices': 0.5,
        'projectapp:solutions': 0.7,
        'projectapp:pricing': 0.8,

        # Dynamic Index Pages (Medium Priority)
        'projectapp:ourWorks': 0.9,  # Case Studies Index.docx]
        'projectapp:blogs': 0.6,  # Blog Index.docx]

        # Utility/Information Pages (Standard/Low Priority)
        'projectapp:testimonials': 0.8,  # Testimonials.docx]
        'projectapp:faq_list': 0.5,  # FAQ.docx]
        'projectapp:enquireNow': 1.0,
        'projectapp:terms': 0.3,  # Terms/Privacy.docx]
        'projectapp:dataprocessing': 0.3,  # Data Processing Agreement

        # Order Flow/Internal Pages (Lower Priority)
        'projectapp:orderFlow': 1.0,
    }

    def items(self):
        # This list must match the keys in the priority_map
        return list(self.priority_map.keys())

    def location(self, item):
        # Uses the URL name to generate the path
        return reverse(item)

    def priority(self, item):
        """Returns the specific priority for the given URL item."""
        # Looks up the priority in the map, defaulting to 0.5 if not found
        return self.priority_map.get(item, 0.5)



# 2. CREATE THE DYNAMIC BLOG SITEMAP CLASS
class BlogSitemap(Sitemap):
    # Set the default frequency and priority for individual blog posts
    changefreq = "monthly" # Blog posts change less frequently than weekly
    priority = 0.8

    def items(self):
        """Returns a QuerySet of all blog objects."""
        # Since you don't have a 'status' or 'is_published' field,
        # this assumes all entries in the Blog table should be included.
        return Blog.objects.all().order_by('-date')

    def lastmod(self, obj):
        """
        Uses the 'date' field since there is no 'updated_at' field.
        This means the sitemap reports the creation date, not the last modification date.
        """
        return obj.updated_at