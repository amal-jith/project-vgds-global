import openpyxl
from django.contrib import admin
from django.http import HttpResponse


from django.utils.safestring import mark_safe

from .models import FAQ, Testimonials, Order, Work, TeamMember, Rating, Blog, BlogBlock, HeroImageSwiperOne, HeroImageSwiperTwo, HeroImageMobile, AustralianHomeSwiper, UKHomeSwiper, USAHomeSwiper, IndiaHomeSwiper


# Register your models here.


@admin.register(FAQ)
class FAQadmin(admin.ModelAdmin):
    list_display = ('question', 'created_at')
    ordering = ('-created_at',)

@admin.register(Testimonials)
class TestimonialAdmin(admin.ModelAdmin):
    list_display = ('name', 'date', 'trustpilot_url')
    list_filter = ('date',)
    search_fields = ('name', 'content')

@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ("full_name", "email", "delivery_date", "created_at")
    readonly_fields = ("created_at",)
    list_filter = ("marketing_opt_in",)
    actions = ["export_as_excel"]

    def export_as_excel(self, request, queryset):
        workbook = openpyxl.Workbook()
        sheet = workbook.active
        sheet.title = "Orders"

        # Header
        headers = [
            "Full Name", "Email", "Phone",
            "Marketing Opt-in", "Created At"
        ]
        sheet.append(headers)

        # Data rows
        for obj in queryset:
            sheet.append([
                obj.full_name,
                obj.email,
                obj.phone,
                "Yes" if obj.marketing_opt_in else "No",
                obj.created_at.strftime('%Y-%m-%d %H:%M'),
            ])

        # Prepare HTTP response
        response = HttpResponse(content_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
        response['Content-Disposition'] = 'attachment; filename=orders.xlsx'
        workbook.save(response)
        return response

    export_as_excel.short_description = "Export selected orders as Excel"


@admin.register(Work)
class WorkAdmin(admin.ModelAdmin):
    list_display = ('title', 'category', 'image_preview', 'created_at')
    list_filter = ('category', 'is_important')
    search_fields = ('title',)

    def image_preview(self, obj):
        if obj.image:
            return mark_safe(f'<img src="{obj.image.url}" width="80" style="object-fit:contain;" />')
        return "-"
    image_preview.short_description = 'Preview'



@admin.register(TeamMember)
class TeamMemberAdmin(admin.ModelAdmin):
    list_display = ('name', 'designation', 'role', 'priority')
    ordering = ('priority',)

@admin.register(Rating)
class RatingAdmin(admin.ModelAdmin):
    list_display = ['value', 'updated_at']

class BlogBlockInline(admin.StackedInline):
    model = BlogBlock
    extra = 1
    fields = ('order', 'block_type', 'content')

@admin.register(Blog)
class BlogAdmin(admin.ModelAdmin):
    list_display = ('title', 'date', 'slug')
    fields = ('title', 'subtitle', 'image', 'date', 'slug', 'meta_title','meta_description',)
    prepopulated_fields = {'slug': ('title',)}
    inlines = [BlogBlockInline]



@admin.register(HeroImageSwiperOne)
class HeroImageSwiperOneAdmin(admin.ModelAdmin):
    list_display = ('id', 'image_preview', 'alt_text')
    readonly_fields = ('image_preview',)

    def image_preview(self, obj):
        if obj.image:
            return mark_safe(f'<img src="{obj.image.url}" style="max-height: 100px;" />')
        return "-"
    image_preview.short_description = 'Preview'


@admin.register(HeroImageSwiperTwo)
class HeroImageSwiperTwoAdmin(admin.ModelAdmin):
    list_display = ('id', 'image_preview', 'alt_text')
    readonly_fields = ('image_preview',)

    def image_preview(self, obj):
        if obj.image:
            return mark_safe(f'<img src="{obj.image.url}" style="max-height: 100px;" />')
        return "-"
    image_preview.short_description = 'Preview'


@admin.register(HeroImageMobile)
class HeroImageMobileAdmin(admin.ModelAdmin):
    list_display = ('id', 'image_preview', 'alt_text')
    readonly_fields = ('image_preview',)

    def image_preview(self, obj):
        if obj.image:
            return mark_safe(f'<img src="{obj.image.url}" style="max-height: 100px;" />')
        return "-"
    image_preview.short_description = 'Preview'


@admin.register(AustralianHomeSwiper)
class AustralianHomeSwiperAdmin(admin.ModelAdmin):
    list_display = ('id', 'image_preview', 'alt_text')
    readonly_fields = ('image_preview',)

    def image_preview(self, obj):
        if obj.image:
            return mark_safe(f'<img src="{obj.image.url}" style="max-height: 100px;" />')
        return "-"
    image_preview.short_description = 'Preview'

@admin.register(UKHomeSwiper)
class UKHomeSwiperAdmin(admin.ModelAdmin):
    list_display = ('id', 'image_preview', 'alt_text')
    readonly_fields = ('image_preview',)

    def image_preview(self, obj):
        if obj.image:
            return mark_safe(f'<img src="{obj.image.url}" style="max-height: 100px;" />')
        return "-"
    image_preview.short_description = 'Preview'

@admin.register(USAHomeSwiper)
class USAHomeSwiperAdmin(admin.ModelAdmin):
    list_display = ('id', 'image_preview', 'alt_text')
    readonly_fields = ('image_preview',)

    def image_preview(self, obj):
        if obj.image:
            return mark_safe(f'<img src="{obj.image.url}" style="max-height: 100px;" />')
        return "-"
    image_preview.short_description = 'Preview'


@admin.register(IndiaHomeSwiper)
class IndiaHomeSwiperAdmin(admin.ModelAdmin):
    list_display = ('id', 'image_preview', 'alt_text')
    readonly_fields = ('image_preview',)

    def image_preview(self, obj):
        if obj.image:
            return mark_safe(f'<img src="{obj.image.url}" style="max-height: 100px;" />')
        return "-"
    image_preview.short_description = 'Preview'