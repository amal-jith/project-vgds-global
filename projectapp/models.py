from django.db import models

from django.utils.text import slugify
from django.urls import reverse


from ckeditor.fields import RichTextField
# Create your models here.

class FAQ(models.Model):
    PAGE_CHOICES = [
        ('home', 'Home Page'),
        ('presentation_design', 'Presentation Design'),
        ('graphics', 'Graphics & Print Design'),
        ('other_services', 'Other Services'),
    ]
    page = models.CharField(max_length=50, choices=PAGE_CHOICES)
    question = models.CharField(max_length=255)
    answer = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['created_at']

    def __str__(self):
        return self.question



class Testimonials(models.Model):
    name = models.CharField(max_length=100)
    profile_image = models.ImageField(upload_to='testimonials/profile_images/', default='testimonials/profile_images/pro.png')
    date = models.DateField()
    content = models.TextField(max_length=400)
    trustpilot_url = models.URLField(blank=True, null=True)
    is_important = models.BooleanField(default=False)

    def __str__(self):
        return f"{self.name} - {self.date.strftime('%d %b %Y')}"




class Order(models.Model):
    # Step 1 - Treatment
    treatment_name = models.CharField(max_length=100, blank=True, null=True)
    treatment_price = models.CharField(max_length=50, blank=True, null=True)

    # Step 2 - Style
    style_name = models.CharField(max_length=100, blank=True, null=True)
    style_file = models.FileField(upload_to="style_files/", blank=True, null=True)

    # Step 3 - Delivery
    delivery_date = models.CharField(max_length=20, blank=True, null=True)
    delivery_rate = models.CharField(max_length=100, blank=True, null=True)
    delivery_slides = models.IntegerField(default=1)
    delivery_option = models.CharField(max_length=100, blank=True, null=True)
    delivery_option_price = models.FloatField(default=0)
    estimated_price_range = models.CharField(max_length=100, blank=True, null=True)

    # Step 4 - Files
    google_checkbox = models.BooleanField(default=False)
    google_link = models.TextField(blank=True, null=True)
    presentation_file = models.FileField(upload_to="presentations/", blank=True, null=True)

    # Step 5 - Payment
    full_name = models.CharField(max_length=200)
    email = models.EmailField()
    phone = models.CharField(max_length=20)
    promo_code = models.CharField(max_length=100, blank=True, null=True)
    agreed_to_terms = models.BooleanField(default=False)
    marketing_opt_in = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Order by {self.full_name} - {self.created_at.strftime('%Y-%m-%d')}"





# Predefined categories to match your buttons
CATEGORY_CHOICES = [
    ('brandingTemplates', 'Branding Templates'),
    ('brochure', 'Brochure'),
    ('businessPresentation', 'Business Presentation'),
    ('companyProfile', 'Company Profile'),
    ('flyer', 'Flyer'),
    ('graphicDesign', 'Graphic Design'),
    ('pitchDeckDesign', 'Pitch Deck Design'),
    ('dataVisualization', 'Data Visualization'),
    ('salesDesign', 'Sales Design'),
    ('trainingDeck', 'Training Deck'),
    ('toolKit', 'Toolkit'),
    ('launchPlan', 'Launch Plan'),
    ('proposalDeck', 'Proposal Deck'),
    ('proficiencyDeck', 'Proficiency Deck'),
    ('growthProposal', 'Growth Proposal'),
    ('investorDeck', 'Investor Deck'),
    ('technicalDeck', 'Technical Deck'),
    ('rebranding', 'Rebranding'),
    ('corporate', 'Corporate'),
    ('strategyDeck', 'Strategy Deck'),

]


class Work(models.Model):
    title = models.CharField(max_length=255)
    category = models.CharField(max_length=50, choices=CATEGORY_CHOICES)
    image = models.ImageField(upload_to='portfolio/')
    is_important = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title


class TeamMember(models.Model):
    ROLE_PRIORITY = [
        ('CEO', 'CEO'),
        ('COO', 'COO'),
        ('CTO', 'CTO'),
        ('DESIGNER', 'Designer'),
        ('PRESENTATION_EXPERT', 'Presentation Expert'),
        ('MEMBER', 'Team Member'),
        ('OTHER', 'Other'),
    ]

    name = models.CharField(max_length=100)
    designation = models.CharField(max_length=100)
    description = models.TextField(max_length=300)
    image = models.ImageField(upload_to='team/images/')

    linkedin = models.URLField(blank=True, null=True)
    dribbble = models.URLField(blank=True, null=True)
    group = models.URLField(blank=True, null=True)

    role = models.CharField(max_length=50, choices=ROLE_PRIORITY, default='MEMBER')
    priority = models.PositiveIntegerField(default=100)  # Lower number = higher priority

    class Meta:
        ordering = ['priority', 'name']

    def __str__(self):
        return self.name


class Rating(models.Model):
    value = models.DecimalField(max_digits=3, decimal_places=1)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Rated {self.value}/5"


class Blog(models.Model):
    title = models.CharField(max_length=200)
    subtitle = models.TextField(max_length=500, help_text="A short summary for previews.")
    image = models.ImageField(upload_to='blog_images/')
    date = models.DateField()
    slug = models.SlugField(unique=True, max_length=200, blank=True)

    updated_at = models.DateTimeField(auto_now=True)

    # --- NEW SEO FIELDS ---
    meta_description = models.CharField(
        max_length=160,
        blank=True,
        help_text="The meta description for search engines (max 160 characters)."
    )
    meta_title = models.CharField(
        max_length=60,
        blank=True,
        help_text="Optional custom page title (max 60 characters). If blank, uses 'title'."
    )

    # --- END NEW SEO FIELDS ---

    class Meta:
        ordering = ['-date']

    def __str__(self):
        return self.title

    def save(self, *args, **kwargs):
        # Auto-generate a unique slug
        if not self.slug:
            base_slug = slugify(self.title)
            slug = base_slug
            counter = 0
            # Ensure uniqueness by appending a number if the slug already exists
            while Blog.objects.filter(slug=slug).exists():
                counter += 1
                slug = f"{base_slug}-{counter}"
            self.slug = slug
        super().save(*args, **kwargs)

    def get_absolute_url(self):
        # Assumes a URL pattern named 'blog_detail' exists
        return reverse('projectapp:blog_detail', kwargs={'slug': self.slug})


class BlogBlock(models.Model):
    # Links this content block back to the main blog post
    blog = models.ForeignKey(
        Blog,
        related_name='blocks',
        on_delete=models.CASCADE,
        help_text="The blog post this content block belongs to."
    )

    BLOCK_TYPE_CHOICES = (
        ('paragraph', 'Paragraph/Standard Text'),
        ('quote', 'Block Quote'),
        ('heading', 'Section Heading'),
        ('list', 'List (Unordered/Ordered)'),
    )
    block_type = models.CharField(max_length=20, choices=BLOCK_TYPE_CHOICES, default='paragraph')

    # Allows the use of the WYSIWYG editor for rich text
    content = RichTextField(blank=True, null=True)

    # Defines the order of the blocks on the detail page
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ['order']
        # Ensures two blocks in the same blog post can't have the same order number
        unique_together = ('blog', 'order')

    def __str__(self):
        return f"Block {self.order} - {self.block_type} for {self.blog.title}"





class HeroImageSwiperOne(models.Model):
    image = models.ImageField(upload_to='hero/swiper1/')
    alt_text = models.CharField(max_length=100, blank=True)

class HeroImageSwiperTwo(models.Model):
    image = models.ImageField(upload_to='hero/swiper2/')
    alt_text = models.CharField(max_length=100, blank=True)

class HeroImageMobile(models.Model):
    image = models.ImageField(upload_to='hero/mobile/')
    alt_text = models.CharField(max_length=100, blank=True)

class AustralianHomeSwiper(models.Model):
    image = models.ImageField(upload_to='hero/mobile/')
    alt_text = models.CharField(max_length=100, blank=True)

class UKHomeSwiper(models.Model):
    image = models.ImageField(upload_to='hero/mobile/')
    alt_text = models.CharField(max_length=100, blank=True)

class USAHomeSwiper(models.Model):
    image = models.ImageField(upload_to='hero/mobile/')
    alt_text = models.CharField(max_length=100, blank=True)

class IndiaHomeSwiper(models.Model):
    image = models.ImageField(upload_to='hero/mobile/')
    alt_text = models.CharField(max_length=100, blank=True)