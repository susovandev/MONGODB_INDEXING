# MongoDB Indexing Implementation Guide

## 📋 Table of Contents

1. [Overview](#overview)
2. [What is MongoDB Indexing?](#what-is-mongodb-indexing)
3. [Project Structure](#project-structure)
4. [Types of Indexes Used in This Project](#types-of-indexes-used-in-this-project)
5. [Data Model & Indexes](#data-model--indexes)
6. [API Endpoints & Query Optimization](#api-endpoints--query-optimization)
7. [Installation & Setup](#installation--setup)
8. [Usage Examples](#usage-examples)
9. [Performance Considerations](#performance-considerations)
10. [Best Practices](#best-practices)

---

## Overview

This project demonstrates **MongoDB Indexing** best practices using a Node.js Express application
with Mongoose ODM. The project implements multiple types of indexes to optimize database queries for
improved performance and faster data retrieval.

### Key Technologies

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **Mongoose** - MongoDB object modeling
- **MongoDB** - NoSQL database
- **Winston** - Logging
- **Joi** - Validation

---

## What is MongoDB Indexing?

MongoDB indexes are **data structures that improve query performance** by allowing the database to
quickly locate data without scanning every document in a collection.

### Why Use Indexes?

| Benefit                | Description                                          |
| ---------------------- | ---------------------------------------------------- |
| **Speed**              | Faster query execution by reducing documents scanned |
| **Efficiency**         | Reduces CPU and I/O operations                       |
| **Sorting**            | Enables efficient sorting of large datasets          |
| **Uniqueness**         | Enforces data integrity with unique constraints      |
| **Geospatial Queries** | Enables location-based searches                      |
| **Text Search**        | Enables full-text search capabilities                |

### Cost of Indexes

- **Write Performance**: Insert, update, and delete operations are slower (must update indexes)
- **Storage**: Indexes consume additional disk space
- **Memory**: Indexes are cached in RAM, consuming memory

---

## Project Structure

```
03-Indexing-Implementation/
├── main.js                          # Entry point
├── package.json                     # Dependencies
├── .env                            # Environment configuration
├── app/
│   ├── app.js                      # Express app setup
│   ├── config/
│   │   └── env.config.js          # Environment variables
│   ├── controllers/
│   │   └── demo.controller.js     # Business logic with queries
│   ├── db/
│   │   └── db.js                  # Database connection
│   ├── middleware/
│   │   ├── errorHandler.middleware.js
│   │   ├── morgan.middleware.js
│   │   ├── notFound.middleware.js
│   │   └── validation.middleware.js
│   ├── models/
│   │   └── demo.model.js          # Schema with indexes
│   ├── routes/
│   │   └── demo.routes.js         # API routes
│   ├── validations/
│   │   └── demo.validation.js     # Request validation
│   └── lib/
│       ├── apiResponse.js         # Response formatter
│       ├── asyncHandler.js        # Async error wrapper
│       ├── errors.js              # Custom errors
│       └── logger.js              # Winston logger
└── logs/                           # Application logs
```

---

## Types of Indexes Used in This Project

### 1. **Single Field Index (Unique Index)**

```javascript
username: {
    type: String,
    required: true,
    unique: true,  // Creates a unique single-field index
}

email: {
    type: String,
    required: true,
    unique: true,  // Creates another unique single-field index
}
```

**Index Created:**

```mongodb
db.demos.createIndex({ username: 1 }, { unique: true })
db.demos.createIndex({ email: 1 }, { unique: true })
```

**Purpose:**

- Enforces uniqueness on username and email
- Prevents duplicate usernames or emails
- Speeds up queries like: `db.demos.findOne({ username: "john_doe" })`

**Query Optimization:**

```javascript
// This query uses the unique index on username
const user = await demoModel.findOne({ username: 'john_doe' });
```

---

### 2. **Compound Index**

```javascript
demoSchema.index({ firstName: 1, lastName: 1 });
```

**Index Created:**

```mongodb
db.demos.createIndex({ firstName: 1, lastName: 1 })
```

**Purpose:**

- Optimizes queries that filter by firstName and lastName together
- Enables efficient sorting by these fields

**Query Optimization:**

```javascript
// This query uses the compound index
const users = await demoModel
	.find({
		firstName: 'John',
		lastName: 'Doe',
	})
	.exec();
```

**ESR Rule (Equality, Sort, Range):**

- **E**quality: firstName (exact match)
- **S**ort: Not applicable in this case
- **R**ange: lastName (exact match)

---

### 3. **Multikey Index**

```javascript
tags: {
    type: [String],
}

demoSchema.index({ tags: 1 });
```

**Index Created:**

```mongodb
db.demos.createIndex({ tags: 1 })
```

**Purpose:**

- Optimizes queries on array fields
- Creates index entries for each element in the array
- Speeds up array searches and $all operations

**Query Optimization:**

```javascript
// Query using multikey index for array searches
const demos = await demoModel
	.find({
		tags: { $all: ['nodejs', 'mongodb'] },
	})
	.exec();
```

**Index Behavior:**

- If a document has `tags: ["nodejs", "mongodb", "express"]`
- The index creates separate entries for each tag
- Queries can quickly find all documents containing specific tags

---

### 4. **Text Index**

```javascript
description: {
    type: String,
}

demoSchema.index({ description: 'text' });
```

**Index Created:**

```mongodb
db.demos.createIndex({ description: "text" })
```

**Purpose:**

- Enables full-text search capabilities
- Optimizes text-based queries
- Performs natural language search

**Query Optimization:**

```javascript
// Full-text search query using text index
const results = await demoModel
	.find({
		$text: { $search: 'frontend development' },
	})
	.exec();
```

**How It Works:**

- Tokenizes text into searchable words
- Removes stop words (the, a, an, etc.)
- Creates index entries for each word
- Supports phrase queries and negation

---

### 5. **Geospatial Index**

```javascript
location: {
    type: {
        type: String,
        enum: ['Point'],
        required: true,
        default: 'Point',
    },
    coordinates: {
        type: [Number],  // [longitude, latitude]
        required: true,
    },
}

demoSchema.index({ location: '2dsphere' });
```

**Index Created:**

```mongodb
db.demos.createIndex({ location: "2dsphere" })
```

**Purpose:**

- Enables location-based queries
- Finds documents within a specified distance
- Supports various geometric queries

**Query Optimization:**

```javascript
// Geospatial query to find users within 5km
const nearbyUsers = await demoModel
	.find({
		location: {
			$near: {
				$geometry: {
					type: 'Point',
					coordinates: [77.2, 28.6], // [lng, lat]
				},
				$maxDistance: 5000, // in meters
			},
		},
	})
	.exec();
```

**Coordinate System:**

- Uses GeoJSON format: `[longitude, latitude]`
- Supports spherical Earth calculations
- Distance is measured in **meters**

---

### 6. **Partial Index**

```javascript
status: {
    type: String,
    enum: ['active', 'inactive'],
    default: 'active',
}

demoSchema.index({ status: 1 }, {
    partialFilterExpression: { status: 'active' }
});
```

**Index Created:**

```mongodb
db.demos.createIndex(
    { status: 1 },
    { partialFilterExpression: { status: "active" } }
)
```

**Purpose:**

- Only indexes documents that match the filter condition
- Reduces index size by excluding inactive documents
- Improves write performance for filtered queries
- More efficient for sparse data patterns

**Query Optimization:**

```javascript
// This query can efficiently use the partial index
const activeUsers = await demoModel
	.find({
		status: 'active',
	})
	.exec();

// This query won't use the partial index (status != active)
const inactiveUsers = await demoModel
	.find({
		status: 'inactive',
	})
	.exec();
```

**Benefits:**

- Smaller index size = less memory usage
- Faster writes to fields not in the index
- Ideal for queries filtering on frequently queried subsets

---

## Data Model & Indexes

### Demo Schema Definition

```javascript
// Location: app/models/demo.model.js

const demoSchema = new mongoose.Schema(
	{
		// Single-field unique index (implicit in Mongoose)
		username: {
			type: String,
			required: true,
			unique: true,
		},

		// Single-field unique index
		email: {
			type: String,
			required: true,
			unique: true,
		},

		firstName: String,
		lastName: String,

		tags: {
			type: [String],
		},

		description: {
			type: String,
		},

		location: {
			type: {
				type: String,
				enum: ['Point'],
				required: true,
				default: 'Point',
			},
			coordinates: {
				type: [Number],
				required: true,
			},
		},

		status: {
			type: String,
			enum: ['active', 'inactive'],
			default: 'active',
		},
	},
	{ timestamps: true },
);

// Explicit Index Declarations
demoSchema.index({ firstName: 1, lastName: 1 }); // Compound index
demoSchema.index({ tags: 1 }); // Multikey index
demoSchema.index({ description: 'text' }); // Text index
demoSchema.index({ location: '2dsphere' }); // Geospatial index
demoSchema.index(
	{ status: 1 },
	{
		partialFilterExpression: { status: 'active' },
	},
); // Partial index
```

### Index Summary Table

| Field                 | Index Type | Direction | Purpose               | Used In                |
| --------------------- | ---------- | --------- | --------------------- | ---------------------- |
| `username`            | Unique     | 1         | Unique constraint     | Implicit               |
| `email`               | Unique     | 1         | Unique constraint     | Implicit               |
| `firstName, lastName` | Compound   | 1, 1      | Combined search       | `/api/demo` GET        |
| `tags`                | Multikey   | 1         | Array search          | `/api/demo/search` GET |
| `description`         | Text       | text      | Full-text search      | `/api/demo/search` GET |
| `location`            | Geospatial | 2dsphere  | Distance queries      | `/api/demo/search` GET |
| `status`              | Partial    | 1         | Active documents only | Implicit               |

---

## API Endpoints & Query Optimization

### 1. **POST /api/demo - Create Demo**

**Endpoint:** `POST http://localhost:5555/api/demo`

**Request Body:**

```json
{
	"username": "john_doe",
	"email": "john@example.com",
	"firstName": "John",
	"lastName": "Doe",
	"tags": ["nodejs", "mongodb", "express"],
	"description": "Full-stack developer with expertise in MERN stack",
	"lat": 28.6,
	"lng": 77.2
}
```

**Index Usage:**

- **Unique Index (username)**: Validates uniqueness before insert
- **Unique Index (email)**: Validates uniqueness before insert

**Controller Code:**

```javascript
createDemo = asyncHandler(async (req, res) => {
	const { username, email, firstName, lastName, tags, description, lat, lng } = req.body;

	// Index checks uniqueness during creation
	const doc = await demoModel.create({
		username,
		email,
		firstName,
		lastName,
		tags,
		description,
		location: {
			coordinates: [lng, lat],
		},
	});

	sendResponse(res, StatusCodes.CREATED, 'Demo created successfully', doc);
});
```

**Response:**

```json
{
	"status": true,
	"statusCode": 201,
	"message": "Demo created successfully",
	"data": {
		"_id": "507f1f77bcf86cd799439011",
		"username": "john_doe",
		"email": "john@example.com",
		"firstName": "John",
		"lastName": "Doe",
		"tags": ["nodejs", "mongodb", "express"],
		"description": "Full-stack developer with expertise in MERN stack",
		"location": {
			"type": "Point",
			"coordinates": [77.2, 28.6]
		},
		"status": "active",
		"createdAt": "2024-12-15T10:30:00Z",
		"updatedAt": "2024-12-15T10:30:00Z"
	}
}
```

---

### 2. **GET /api/demo - List Demo with Filters**

**Endpoint:** `GET http://localhost:5555/api/demo?firstName=john&lastName=doe&status=active`

**Query Parameters:**

- `firstName` (optional): Filter by first name (regex search)
- `lastName` (optional): Filter by last name (regex search)
- `status` (optional): Filter by status (regex search)

**Index Usage:**

- **Compound Index (firstName, lastName)**: Optimizes filter queries
- **Partial Index (status)**: Optimizes status filtering for active documents

**Controller Code:**

```javascript
listDemo = asyncHandler(async (req, res) => {
	const { firstName, lastName, status } = req.query;

	const filter = {};
	if (firstName) filter.firstName = { $regex: firstName, $options: 'i' };
	if (lastName) filter.lastName = { $regex: lastName, $options: 'i' };
	if (status) filter.status = { $regex: status, $options: 'i' };

	// Uses compound index for firstName + lastName
	const data = await demoModel.find(filter).exec();

	sendResponse(res, StatusCodes.OK, 'Data found successfully', data);
});
```

**Response:**

```json
{
	"status": true,
	"statusCode": 200,
	"message": "Data found successfully",
	"data": [
		{
			"_id": "507f1f77bcf86cd799439011",
			"username": "john_doe",
			"email": "john@example.com",
			"firstName": "John",
			"lastName": "Doe",
			"tags": ["nodejs", "mongodb"],
			"description": "Full-stack developer",
			"location": {
				"type": "Point",
				"coordinates": [77.2, 28.6]
			},
			"status": "active",
			"createdAt": "2024-12-15T10:30:00Z",
			"updatedAt": "2024-12-15T10:30:00Z"
		}
	]
}
```

---

### 3. **GET /api/demo/search - Advanced Search**

**Endpoint:**
`GET http://localhost:5555/api/demo/search?text=frontend&tags=nodejs,mongodb&lng=77.2&lat=28.6&distance=5000`

**Query Parameters:**

- `text` (optional): Full-text search on description
- `tags` (optional): Filter by tags (comma-separated)
- `lng` (optional): Longitude for geospatial query
- `lat` (optional): Latitude for geospatial query
- `distance` (optional): Max distance in meters (default: 5000)

**Index Usage:**

- **Text Index (description)**: Full-text search on description
- **Multikey Index (tags)**: Array search for tags
- **Geospatial Index (location)**: Distance-based location search

**Controller Code:**

⚠️ **IMPORTANT: MongoDB Constraint**

MongoDB does **NOT** allow `$text` and `$near` (geospatial) operators in the same query. If both are
provided, MongoDB will throw an error: `"text and geoNear not allowed in same query"`

```javascript
searchDemo = asyncHandler(async (req, res) => {
	const { text, tags, lng, lat, distance } = req.query;

	const query = {};

	// CONSTRAINT: Cannot use $text with $near in same query
	// Solution: Prioritize geospatial search if both provided

	const hasTextSearch = !!text;
	const hasGeoSearch = !!(lng && lat);

	// If both text and geo are provided, use geo search (geoNear takes priority)
	if (hasGeoSearch) {
		// Uses geospatial index (can be combined with tags but NOT text)
		query.location = {
			$near: {
				$geometry: {
					type: 'Point',
					coordinates: [Number(lng), Number(lat)],
				},
				$maxDistance: Number(distance) || 5000,
			},
		};
	} else if (hasTextSearch) {
		// Uses text index only if geospatial search is not provided
		query.$text = { $search: text };
	}

	// Tags can be combined with both text and geospatial searches
	if (tags) {
		query.tags = {
			$all: tags.split(',').map((tag) => new RegExp(tag, 'i')),
		};
	}

	const data = await demoModel.find(query).exec();

	sendResponse(res, StatusCodes.OK, 'Data found successfully', data);
});
```

**Why This Error Occurs:**

MongoDB has a fundamental constraint: the `$text` operator (full-text search) and the `$near`
operator (geospatial query) cannot be used together in a single query because:

1. **$text** requires a text index and performs tokenized word matching
2. **$near** requires a geospatial index (2d or 2dsphere) and performs distance calculations
3. These two index types and query mechanisms are incompatible in MongoDB

**Valid Query Combinations:**

| Combination           | Valid     | Index Used            | Example                                       |
| --------------------- | --------- | --------------------- | --------------------------------------------- |
| Text only             | ✅ Yes    | Text Index            | `{ $text: { $search: "nodejs" } }`            |
| Tags only             | ✅ Yes    | Multikey Index        | `{ tags: { $all: [...] } }`                   |
| Geo only              | ✅ Yes    | Geospatial Index      | `{ location: { $near: {...} } }`              |
| **Text + Tags**       | ✅ Yes    | Text + Multikey       | `{ $text: {...}, tags: {...} }`               |
| **Geo + Tags**        | ✅ Yes    | Geospatial + Multikey | `{ location: { $near: {...} }, tags: {...} }` |
| **Text + Geo**        | ❌ **No** | N/A                   | ❌ ERROR                                      |
| **Text + Geo + Tags** | ❌ **No** | N/A                   | ❌ ERROR                                      |

**Solution Strategy:**

The controller implements **priority-based search**:

- If user provides **geospatial coordinates** (lng, lat): Use geospatial search (can combine with
  tags)
- If user provides only **text**: Use text search (can combine with tags)
- If both provided: Geospatial search takes priority

**Response:**

```json
{
	"status": true,
	"statusCode": 200,
	"message": "Data found successfully",
	"data": [
		{
			"_id": "507f1f77bcf86cd799439011",
			"username": "john_doe",
			"email": "john@example.com",
			"firstName": "John",
			"lastName": "Doe",
			"tags": ["nodejs", "mongodb", "express"],
			"description": "Full-stack developer with frontend expertise",
			"location": {
				"type": "Point",
				"coordinates": [77.2, 28.6]
			},
			"status": "active",
			"createdAt": "2024-12-15T10:30:00Z",
			"updatedAt": "2024-12-15T10:30:00Z"
		}
	]
}
```

---

## Installation & Setup

### Prerequisites

- Node.js (v20 or higher)
- MongoDB (local or cloud instance)
- npm

### Step 1: Clone or Setup the Project

```bash
cd "d:\WebSkitters Academy\Assignments\03-Indexing-Implementation"
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Configure Environment Variables

Create a `.env` file in the root directory:

```env
PORT=5555
NODE_ENV=development
DATABASE_URI=mongodb://localhost:27017/indexing_demo
```

**For MongoDB Atlas (Cloud):**

```env
DATABASE_URI=mongodb+srv://username:password@cluster.mongodb.net/indexing_demo?retryWrites=true&w=majority
```

### Step 4: Start the Application

**Development Mode (with auto-reload):**

```bash
npm run dev
```

**Production Mode:**

```bash
npm start
```

**Expected Output:**

```
Server running on port 5555 in development mode
Health check: http://localhost:5555/health-check
DATABASE CONNECTED SUCCESSFULLY: localhost
```

### Step 5: Verify Database Connection

```bash
curl http://localhost:5555/health-check
```

---

## Usage Examples

### Example 1: Create Multiple Demos

```bash
# Create first demo
curl -X POST http://localhost:5555/api/demo \
  -H "Content-Type: application/json" \
  -d '{
    "username": "jane_smith",
    "email": "jane@example.com",
    "firstName": "Jane",
    "lastName": "Smith",
    "tags": ["react", "javascript", "css"],
    "description": "Frontend developer specializing in React and modern web technologies",
    "lat": 28.5,
    "lng": 77.1
  }'

# Create second demo
curl -X POST http://localhost:5555/api/demo \
  -H "Content-Type: application/json" \
  -d '{
    "username": "bob_wilson",
    "email": "bob@example.com",
    "firstName": "Bob",
    "lastName": "Wilson",
    "tags": ["nodejs", "python", "devops"],
    "description": "Backend engineer with DevOps expertise and cloud infrastructure knowledge",
    "lat": 28.7,
    "lng": 77.3
  }'
```

### Example 2: List with Filters (Using Compound Index)

```bash
# Find all users with firstName "Jane" and lastName "Smith"
curl "http://localhost:5555/api/demo?firstName=Jane&lastName=Smith"

# Find all active users (using partial index)
curl "http://localhost:5555/api/demo?status=active"

# Find with multiple filters
curl "http://localhost:5555/api/demo?firstName=Bob&lastName=Wilson&status=active"
```

### Example 3: Full-Text Search (Using Text Index)

```bash
# Search for developers with "frontend" in description
curl "http://localhost:5555/api/demo/search?text=frontend"

# Search for "React" or "modern"
curl "http://localhost:5555/api/demo/search?text=React%20modern"
```

### Example 4: Filter by Tags (Using Multikey Index)

```bash
# Find all users with both nodejs AND mongodb tags
curl "http://localhost:5555/api/demo/search?tags=nodejs,mongodb"

# Find users with react OR javascript tags
curl "http://localhost:5555/api/demo/search?tags=react,javascript"
```

### Example 5: Geospatial Query (Using 2dsphere Index)

```bash
# Find all users within 10km of coordinates (77.2, 28.6)
curl "http://localhost:5555/api/demo/search?lng=77.2&lat=28.6&distance=10000"

# Find users within 5km (default distance)
curl "http://localhost:5555/api/demo/search?lng=77.2&lat=28.6"
```

### Example 6: Text Search with Tags (NO Geospatial)

```bash
# Search with text AND tags (NO location)
# This works because text and tags can be combined
curl "http://localhost:5555/api/demo/search?text=developer&tags=nodejs,mongodb"
```

### Example 7: Geospatial Search with Tags (NO Text)

```bash
# Search with location AND tags (NO text search)
# This works because geospatial and tags can be combined
curl "http://localhost:5555/api/demo/search?tags=nodejs,mongodb&lng=77.2&lat=28.6&distance=20000"
```

### Example 8: What NOT to Do - Text + Geospatial

```bash
# ❌ THIS WILL CAUSE AN ERROR:
# "text and geoNear not allowed in same query"
curl "http://localhost:5555/api/demo/search?text=developer&tags=nodejs,mongodb&lng=77.2&lat=28.6&distance=20000"

# ✅ SOLUTION: Choose one approach:
# Option A: Use text search with tags
curl "http://localhost:5555/api/demo/search?text=developer&tags=nodejs,mongodb"

# Option B: Use geospatial search with tags
curl "http://localhost:5555/api/demo/search?tags=nodejs,mongodb&lng=77.2&lat=28.6"
```

---

## Performance Considerations

### 1. **Index Creation Cost**

| Operation        | Impact                           | Mitigation                                |
| ---------------- | -------------------------------- | ----------------------------------------- |
| Create Index     | Locks collection during creation | Create indexes during low-traffic periods |
| Large Collection | High CPU and I/O usage           | Use background index building             |
| Multiple Indexes | Increases write latency          | Avoid unnecessary indexes                 |

### 2. **Write Performance**

```
Without Index:
- INSERT: 1ms (no overhead)

With 1 Index:
- INSERT: 1.2ms (slight overhead to update index)

With Multiple Indexes (as in this project):
- INSERT: ~2-3ms (index updates add latency)
```

### 3. **Read Performance Gains**

```
Collection Size: 1,000,000 documents

Without Index:
- Query: 500-1000ms (full collection scan)

With Compound Index:
- Query: 1-5ms (90x+ faster)
```

### 4. **Index Size Estimation**

```javascript
// View all indexes and their sizes
db.demos.stats().indexSizes

// Typical sizes:
{
  "_id_": 40 KB,
  "username_1": 35 KB,
  "email_1": 35 KB,
  "firstName_1_lastName_1": 50 KB,
  "tags_1": 60 KB (multikey),
  "description_text": 100 KB (text index),
  "location_2dsphere": 80 KB,
  "status_1": 20 KB (partial index)
}
```

### 5. **Monitoring Indexes**

```javascript
// Get all indexes on a collection
db.demos.getIndexes();

// Get index statistics
db.demos.aggregate([{ $indexStats: {} }]);

// Check query execution plan
db.demos.find({ firstName: 'John', lastName: 'Doe' }).explain('executionStats');
```

---

## Best Practices

### ✅ DO

1. **Create Indexes Before Launching to Production**

   ```javascript
   // Define indexes in schema during development
   demoSchema.index({ userId: 1 });
   ```

2. **Use Compound Indexes for Multi-Field Queries**

   ```javascript
   // Instead of multiple single indexes
   demoSchema.index({ firstName: 1, lastName: 1, email: 1 });
   ```

3. **Follow ESR Rule for Compound Indexes**
   - **E**quality: Exact matches first
   - **S**ort: Sort fields next
   - **R**ange: Range operators last

   ```javascript
   // Good: ESR order
   db.users.find({ status: 'active' }).sort({ createdAt: -1 }).where('age').gt(18);
   // Index: { status: 1, createdAt: -1, age: 1 }
   ```

4. **Use Partial Indexes for Filtered Queries**

   ```javascript
   demoSchema.index(
   	{ status: 1 },
   	{
   		partialFilterExpression: { status: 'active' },
   	},
   );
   ```

5. **Monitor Query Performance**
   ```javascript
   const stats = await demoModel.find({ name: 'John' }).explain('executionStats');
   console.log(stats.executionStats.totalDocsExamined); // Should be low
   console.log(stats.executionStats.totalKeysExamined); // Should be low
   ```

### ❌ DON'T

1. **Don't Create Indexes on Low-Cardinality Fields**

   ```javascript
   // Bad: Only 2 values (active/inactive)
   demoSchema.index({ status: 1 }); // Without partialFilterExpression
   ```

2. **Don't Create Unnecessary Indexes**

   ```javascript
   // Bad: Every field indexed
   demoSchema.index({ firstName: 1 });
   demoSchema.index({ lastName: 1 });
   demoSchema.index({ email: 1 });
   demoSchema.index({ phone: 1 });
   // Better: Create compound or partial indexes
   ```

3. **Don't Use Indexes on Rarely Queried Fields**

   ```javascript
   // Bad: Rarely queried but indexed
   demoSchema.index({ internalNotes: 1 });
   ```

4. **Don't Ignore Index Maintenance**

   ```javascript
   // Should monitor and remove unused indexes
   db.demos.dropIndex('firstName_1');
   ```

5. **Don't Create Too Many Indexes on Write-Heavy Collections**
   ```javascript
   // Bad for high write throughput
   // Each index adds write latency
   // Balance read vs write performance
   ```

### 📊 Query Plan Analysis

```javascript
// Check if query uses an index
const explainResult = await demoModel
	.find({ firstName: 'John', lastName: 'Doe' })
	.explain('executionStats');

console.log({
	executionStages: explainResult.executionStats.executionStages.stage,
	docsExamined: explainResult.executionStats.totalDocsExamined,
	docsReturned: explainResult.executionStats.nReturned,
	executionTime: explainResult.executionStats.executionTime,
	// COLLSCAN = No index used (bad)
	// IXSCAN = Index scan (good)
});
```

---

## Advanced Index Concepts

### 1. **Index Direction (Ascending vs Descending)**

```javascript
// Ascending (1) - default
demoSchema.index({ createdAt: 1 });

// Descending (-1) - useful for reverse order
demoSchema.index({ createdAt: -1 });

// Mixed in compound index
demoSchema.index({ status: 1, createdAt: -1 });
```

### 2. **Sparse Index**

```javascript
demoSchema.index({ phone: 1 }, { sparse: true });
// Only indexes documents where phone field exists
// Reduces index size for optional fields
```

### 3. **TTL Index (Time To Live)**

```javascript
// Automatically delete documents after 30 days
demoSchema.index({ createdAt: 1 }, { expireAfterSeconds: 2592000 });
```

### 4. **Index Collation**

```javascript
// Case-insensitive and accent-insensitive search
demoSchema.index(
	{ email: 1 },
	{
		collation: { locale: 'en', strength: 2 },
	},
);
```

---

## Common Index Issues & Solutions

| Issue            | Cause                 | Solution                                   |
| ---------------- | --------------------- | ------------------------------------------ |
| Slow queries     | No appropriate index  | Use `explain()` to identify needed indexes |
| High disk usage  | Too many indexes      | Remove unused indexes with `dropIndex()`   |
| Slow writes      | Excessive indexes     | Balance read vs write performance          |
| Wrong index used | Index selectivity low | Reorder compound index fields (ESR)        |
| Memory pressure  | Large indexes         | Use sparse or partial indexes              |

### ⚠️ MongoDB Text & Geospatial Constraint

**Error:** `"text and geoNear not allowed in same query"`

**Cause:** MongoDB's `$text` operator (text index) and `$near` operator (geospatial index) cannot be
used in the same query due to incompatible index structures and search mechanisms.

**Scenarios That Cause Error:**

```javascript
// ❌ WRONG: Text search with geospatial
db.demos.find({
    $text: { $search: "developer" },
    location: {
        $near: {
            $geometry: { type: 'Point', coordinates: [77.2, 28.6] },
            $maxDistance: 5000
        }
    }
})

// ❌ WRONG: Query string has both text and geo parameters
GET /api/demo/search?text=developer&lng=77.2&lat=28.6
```

**Correct Approaches:**

```javascript
// ✅ CORRECT: Text search alone
db.demos.find({
	$text: { $search: 'developer' },
});

// ✅ CORRECT: Text search with tags
db.demos.find({
	$text: { $search: 'developer' },
	tags: { $all: ['nodejs'] },
});

// ✅ CORRECT: Geospatial search alone
db.demos.find({
	location: {
		$near: {
			$geometry: { type: 'Point', coordinates: [77.2, 28.6] },
			$maxDistance: 5000,
		},
	},
});

// ✅ CORRECT: Geospatial search with tags
db.demos.find({
	location: {
		$near: {
			$geometry: { type: 'Point', coordinates: [77.2, 28.6] },
			$maxDistance: 5000,
		},
	},
	tags: { $all: ['nodejs'] },
});
```

**Implementation in Controller:**

The `searchDemo` controller handles this by implementing **priority-based search logic**:

1. Check if geospatial parameters (lng, lat) are provided
2. If yes: Use geospatial search (ignore text parameter if provided)
3. If no: Use text search (if text parameter provided)
4. Tags parameter can be combined with either search type

```javascript
// Priority Logic
const hasTextSearch = !!text;
const hasGeoSearch = !!(lng && lat);

if (hasGeoSearch) {
	// Use geospatial (can combine with tags)
} else if (hasTextSearch) {
	// Use text search (can combine with tags)
}
```

**Alternative Solutions:**

If you need to combine text and geospatial searches:

1. **Separate API Calls:**
   - First call: Text search to get IDs
   - Second call: Filter those IDs by location

2. **Application-Level Filtering:**
   - Perform text search in MongoDB
   - Filter results in Node.js application code for location

3. **Atlas Search (Paid Feature):**
   - Use MongoDB Atlas Search for advanced text capabilities
   - Combine with geospatial queries through aggregation pipeline

---

## Common Index Issues & Solutions (Additional)

---

## Conclusion

MongoDB indexing is a critical aspect of database optimization. This project demonstrates:

1. **Unique Indexes** - Enforce data integrity
2. **Compound Indexes** - Optimize multi-field queries
3. **Multikey Indexes** - Enable array searches
4. **Text Indexes** - Support full-text search
5. **Geospatial Indexes** - Enable location-based queries
6. **Partial Indexes** - Reduce index size and write overhead

By understanding and properly implementing indexes, you can significantly improve application
performance while maintaining data consistency.

---

## Resources

- [MongoDB Indexes Documentation](https://docs.mongodb.com/manual/indexes/)
- [Mongoose Indexing Guide](<https://mongoosejs.com/docs/api/schema.html#Schema.prototype.index()>)
- [Index Performance Analysis](https://docs.mongodb.com/manual/tutorial/analyze-query-performance/)
- [Index Types](https://docs.mongodb.com/manual/indexes/#index-types)
- [Compound Index Design](https://docs.mongodb.com/manual/core/index-compound/)

---

## Author Information

- **Author:** [Susovan Das](https://github.com/susovandev)
- **GitHub:** [github.com/susovan](https://github.com/susovandev)
- **Email:** [susovandas985@gmail.com](mailto:susovandas985@gmail.com)

---
