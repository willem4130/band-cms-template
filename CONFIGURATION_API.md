# Configuration API Documentation

Complete API reference for the Band Website Template backend configuration system.

## 🔗 Base URL

All API endpoints use the base URL: `/api`

**Authentication**: Currently open for development. Implement authentication middleware for production.

**Content-Type**: All requests should use `application/json`

**Required Parameter**: All endpoints require `tenantSlug` query parameter to identify the tenant.

## 📋 API Response Format

All endpoints return a consistent response format:

```typescript
interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  details?: any;
}
```

### Success Response
```json
{
  "success": true,
  "data": { /* response data */ },
  "message": "Operation completed successfully"
}
```

### Error Response
```json
{
  "success": false,
  "error": "Error description",
  "details": { /* additional error info */ }
}
```

## 🚀 Initialization

### Initialize Tenant Data
Convert static TypeScript data to database records.

```http
POST /api/config/initialize?tenantSlug={slug}
```

**Request Body**:
```json
{
  "tenantSlug": "your-band-slug",
  "forceOverwrite": false,
  "userId": "optional-user-id"
}
```

**Response**:
```json
{
  "success": true,
  "message": "Band data successfully initialized in database",
  "data": {
    "tenant": { /* tenant object */ },
    "band": { /* band object */ },
    "membersCount": 4,
    "albumsCount": 3,
    "toursCount": 3,
    "configurations": {
      "theme": "theme-id",
      "animation": "animation-id",
      "components": 4
    }
  }
}
```

### Get Tenant Status
Check if tenant is initialized and get complete tenant data.

```http
GET /api/config/initialize?tenantSlug={slug}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "id": "tenant-id",
    "name": "Band Name",
    "slug": "band-slug",
    "band": { /* complete band data with relationships */ },
    "themes": [ /* theme configurations */ ],
    "animations": [ /* animation configurations */ ],
    "components": [ /* component configurations */ ]
  }
}
```

## 🎵 Band Data Management

### Get Band Data
Retrieve band information with optional related data.

```http
GET /api/band?tenantSlug={slug}&include={relations}
```

**Query Parameters**:
- `include`: Comma-separated list: `members`, `albums`, `tours`, `social`, `tracks`, `shows`

**Response**:
```json
{
  "success": true,
  "data": {
    "id": "band-id",
    "name": "Band Name",
    "slug": "band-slug", 
    "genre": ["Electronic"],
    "location": "Neo-Angeles",
    "description": "Band description",
    "bio": "Extended biography",
    "logoUrl": "https://example.com/logo.jpg",
    "bannerUrl": "https://example.com/banner.jpg",
    "heroVideoUrl": "https://example.com/hero.mp4",
    "email": "contact@band.com",
    "phone": "+1234567890",
    "website": "https://band.com",
    "isActive": true,
    "members": [ /* if included */ ],
    "albums": [ /* if included */ ],
    "tours": [ /* if included */ ],
    "socialMedia": [ /* if included */ ]
  }
}
```

### Update Band Data
Update band information.

```http
PUT /api/band?tenantSlug={slug}
```

**Request Body**:
```json
{
  "name": "Updated Band Name",
  "genre": ["Electronic", "Synthwave"],
  "location": "New Location",
  "description": "Updated description",
  "logoUrl": "https://example.com/new-logo.jpg",
  "email": "new@email.com"
}
```

## 👥 Band Members Management

### Get Band Members
Retrieve all band members.

```http
GET /api/band/members?tenantSlug={slug}&includeInactive={boolean}
```

**Response**:
```json
{
  "success": true,
  "data": [
    {
      "id": "member-id",
      "name": "Alex Rodriguez",
      "stageName": "Synth",
      "role": "Lead Producer/Synthesizer",
      "bio": "Member biography",
      "photoUrl": "https://example.com/photo.jpg",
      "isActive": true,
      "sortOrder": 0,
      "socialMedia": [ /* member social media */ ]
    }
  ]
}
```

### Create Band Member
Add new band member.

```http
POST /api/band/members?tenantSlug={slug}
```

**Request Body**:
```json
{
  "name": "New Member",
  "stageName": "Stage Name",
  "role": "Musician Role",
  "bio": "Member biography",
  "photoUrl": "https://example.com/photo.jpg",
  "sortOrder": 1
}
```

### Update Band Member
Update existing band member.

```http
PUT /api/band/members/{memberId}?tenantSlug={slug}
```

### Delete Band Member
Remove band member (soft delete by default).

```http
DELETE /api/band/members/{memberId}?tenantSlug={slug}&hardDelete={boolean}
```

### Reorder Band Members
Change the display order of band members.

```http
PUT /api/band/members?tenantSlug={slug}
```

**Request Body**:
```json
{
  "memberIds": ["member-1", "member-2", "member-3"]
}
```

## 🎨 Theme Management

### Get Themes
Retrieve theme configurations with optional presets.

```http
GET /api/themes?tenantSlug={slug}&activeOnly={boolean}&includePresets={boolean}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "themes": [
      {
        "id": "theme-id",
        "name": "Neon Voltage Theme",
        "description": "Custom electronic theme",
        "colors": {
          "primary": { /* color palette */ },
          "accent": { /* accent colors */ },
          "neutral": { /* neutral colors */ }
        },
        "typography": { /* font configuration */ },
        "version": 1,
        "isActive": true,
        "isDefault": true
      }
    ],
    "presets": [ /* if includePresets=true */ ]
  }
}
```

### Create Theme
Create new custom theme.

```http
POST /api/themes?tenantSlug={slug}
```

**Request Body**:
```json
{
  "name": "Custom Theme",
  "description": "My custom theme",
  "colors": {
    "primary": {
      "neonPink": "#FF0080",
      "electricCyan": "#00FFFF"
    }
  },
  "typography": {
    "heading": "Orbitron",
    "body": "Inter"
  }
}
```

### Apply Preset Theme
Apply a genre-based preset theme.

```http
PUT /api/themes?tenantSlug={slug}&action=apply-preset
```

**Request Body**:
```json
{
  "genre": "electronic"
}
```

**Available Genres**: `electronic`, `rock`, `pop`, `jazz`, `classical`, `neutral`

### Set Default Theme
Set a theme as the default.

```http
PUT /api/themes?tenantSlug={slug}&action=set-default
```

**Request Body**:
```json
{
  "themeId": "theme-id"
}
```

### Update Theme
Update existing theme.

```http
PUT /api/themes/{themeId}?tenantSlug={slug}
```

### Duplicate Theme
Create a copy of existing theme.

```http
PUT /api/themes/{themeId}?tenantSlug={slug}&action=duplicate
```

**Request Body**:
```json
{
  "name": "Theme Copy Name"
}
```

### Delete Theme
Remove theme (cannot delete default theme).

```http
DELETE /api/themes/{themeId}?tenantSlug={slug}
```

## ✨ Effects Configuration

### Get Effects
Retrieve effects configurations with optional presets.

```http
GET /api/effects?tenantSlug={slug}&component={component}&includePresets={boolean}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "configurations": [
      {
        "id": "config-id",
        "name": "Global Effects",
        "component": "global",
        "variant": "default",
        "config": {
          "aurora": { /* aurora configuration */ },
          "magnetic": { /* magnetic configuration */ },
          "particles": { /* particles configuration */ },
          "wavyText": { /* wavy text configuration */ },
          "glowCursor": { /* glow cursor configuration */ },
          "globalSettings": { /* global settings */ }
        },
        "version": 1,
        "isActive": true
      }
    ],
    "presets": [ /* if includePresets=true */ ],
    "defaults": { /* default configuration */ }
  }
}
```

### Create Effects Configuration
Create new effects configuration.

```http
POST /api/effects?tenantSlug={slug}
```

**Request Body**:
```json
{
  "name": "Custom Effects",
  "component": "hero",
  "variant": "custom",
  "config": {
    "aurora": {
      "enabled": true,
      "intensity": "high",
      "colors": ["#FF0080", "#00FFFF"]
    }
  }
}
```

### Apply Genre Effects
Apply genre-specific effects preset.

```http
PUT /api/effects?tenantSlug={slug}&action=apply-genre
```

**Request Body**:
```json
{
  "genre": "electronic"
}
```

### Update Global Effects
Update global effects configuration.

```http
PUT /api/effects?tenantSlug={slug}&action=update-global
```

**Request Body**:
```json
{
  "config": {
    "aurora": {
      "enabled": true,
      "intensity": "medium",
      "speed": 1.2
    },
    "globalSettings": {
      "performanceMode": "auto",
      "reduceMotion": false
    }
  }
}
```

## 🧩 Component Configuration

### Get Components
Retrieve component configurations with optional variants.

```http
GET /api/components?tenantSlug={slug}&component={component}&section={section}&includeVariants={boolean}&activeOnly={boolean}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "configurations": [
      {
        "id": "component-id",
        "component": "hero",
        "variant": "aurora",
        "section": "header",
        "config": {
          "type": "aurora-hero",
          "title": "Band Name",
          "subtitle": "Tagline",
          "enableEffects": true
        },
        "styles": { /* custom styles */ },
        "responsive": { /* responsive config */ },
        "version": 1,
        "isActive": true
      }
    ],
    "availableVariants": { /* if includeVariants=true */ }
  }
}
```

### Create Component Configuration
Create new component configuration.

```http
POST /api/components?tenantSlug={slug}
```

**Request Body**:
```json
{
  "component": "gallery",
  "variant": "masonry",
  "section": "main",
  "config": {
    "layout": "masonry",
    "columns": { "desktop": 4, "tablet": 3, "mobile": 2 },
    "spacing": "sm"
  }
}
```

### Apply Component Variant
Apply a predefined component variant.

```http
PUT /api/components?tenantSlug={slug}&action=apply-variant
```

**Request Body**:
```json
{
  "component": "hero",
  "variant": "video",
  "section": "header"
}
```

**Available Variants**:
- **Hero**: `aurora`, `video`, `minimal`
- **Gallery**: `grid`, `masonry`, `carousel`
- **Music**: `albums`, `tracks`, `player`
- **About**: `standard`, `timeline`, `cards`
- **Contact**: `form`, `info`, `combined`

### Bulk Update Components
Update multiple component configurations.

```http
PUT /api/components?tenantSlug={slug}&action=bulk-update
```

**Request Body**:
```json
{
  "configurations": [
    {
      "id": "existing-id",
      "config": { /* updated config */ }
    },
    {
      "component": "new-component",
      "config": { /* new config */ }
    }
  ]
}
```

### Update Component Configuration
Update existing component.

```http
PUT /api/components/{componentId}?tenantSlug={slug}
```

### Duplicate Component Configuration
Create copy of component configuration.

```http
PUT /api/components/{componentId}?tenantSlug={slug}&action=duplicate
```

**Request Body**:
```json
{
  "variant": "new-variant-name",
  "section": "optional-new-section"
}
```

### Delete Component Configuration
Remove component configuration.

```http
DELETE /api/components/{componentId}?tenantSlug={slug}
```

## 🔧 Error Handling

### Common Error Codes

- **400 Bad Request**: Invalid parameters or request body
- **401 Unauthorized**: Authentication required (production)
- **403 Forbidden**: Insufficient permissions
- **404 Not Found**: Resource not found
- **409 Conflict**: Resource already exists
- **500 Internal Server Error**: Server error

### Error Response Examples

**Validation Error**:
```json
{
  "success": false,
  "error": "Validation failed",
  "details": [
    {
      "field": "name",
      "message": "Name is required"
    }
  ]
}
```

**Not Found Error**:
```json
{
  "success": false,
  "error": "Band member not found"
}
```

**Conflict Error**:
```json
{
  "success": false,
  "error": "A configuration with this component/variant/section combination already exists"
}
```

## 🚀 Usage Examples

### JavaScript/TypeScript

```typescript
// Using the ConfigurationService class
import ConfigurationService from '@/lib/services/config-service';

const configService = new ConfigurationService('your-tenant-slug');

// Initialize tenant
await configService.initializeTenant();

// Update band data
const updatedBand = await configService.updateBandData({
  name: 'New Band Name',
  genre: ['Electronic', 'Synthwave']
});

// Apply theme
await configService.applyPresetTheme('electronic');

// Apply component variant
await configService.applyComponentVariant('hero', 'aurora');
```

### Using React Hook

```typescript
// Using the useConfigManager hook
import useConfigManager from '@/hooks/use-config-manager';

function AdminPanel() {
  const {
    bandData,
    themes,
    updateBandData,
    applyPresetTheme,
    applyComponentVariant
  } = useConfigManager('your-tenant-slug');

  const handleThemeChange = async (genre: string) => {
    await applyPresetTheme(genre);
  };

  const handleLayoutChange = async () => {
    await applyComponentVariant('hero', 'video');
  };

  return (
    <div>
      <h1>{bandData?.name}</h1>
      <button onClick={() => handleThemeChange('rock')}>
        Apply Rock Theme
      </button>
      <button onClick={handleLayoutChange}>
        Use Video Hero
      </button>
    </div>
  );
}
```

### cURL Examples

```bash
# Initialize tenant
curl -X POST http://localhost:3000/api/config/initialize \
  -H "Content-Type: application/json" \
  -d '{"tenantSlug": "my-band", "forceOverwrite": true}'

# Update band data
curl -X PUT "http://localhost:3000/api/band?tenantSlug=my-band" \
  -H "Content-Type: application/json" \
  -d '{"name": "Updated Band Name", "genre": ["Rock"]}'

# Apply electronic theme
curl -X PUT "http://localhost:3000/api/themes?tenantSlug=my-band&action=apply-preset" \
  -H "Content-Type: application/json" \
  -d '{"genre": "electronic"}'

# Apply video hero variant
curl -X PUT "http://localhost:3000/api/components?tenantSlug=my-band&action=apply-variant" \
  -H "Content-Type: application/json" \
  -d '{"component": "hero", "variant": "video", "section": "header"}'
```

## 📊 Rate Limiting & Performance

### Recommendations

- **Rate Limiting**: Implement rate limiting in production (not included in template)
- **Caching**: Consider Redis caching for frequently accessed configurations
- **Database Optimization**: Use database indexes (already included in Prisma schema)
- **Pagination**: Large datasets should implement pagination (not included in base endpoints)

### Performance Considerations

- All endpoints use database transactions where appropriate
- Bulk operations are available for multiple updates
- Responses include only necessary data (use `include` parameters wisely)
- Database connections are properly managed and closed

For implementation examples, see the [CUSTOMIZATION_GUIDE.md](./CUSTOMIZATION_GUIDE.md).