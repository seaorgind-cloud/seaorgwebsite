import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import {
  DynamoDBDocumentClient,
  ScanCommand,
  PutCommand,
  GetCommand,
  UpdateCommand,
} from '@aws-sdk/lib-dynamodb';

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

const MEMBERS_TABLE = process.env.MEMBERS_TABLE || 'sea_members';
const EVENTS_TABLE = process.env.EVENTS_TABLE || 'sea_events';
const CAMPAIGNS_TABLE = process.env.CAMPAIGNS_TABLE || 'sea_campaigns';
const NEWS_TABLE = process.env.NEWS_TABLE || 'sea_news';
const TICKETS_TABLE = process.env.TICKETS_TABLE || 'sea_tickets';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type,Authorization',
  'Access-Control-Allow-Methods': 'OPTIONS,GET,POST,PUT,DELETE',
};

export const handler = async (event) => {
  const method = event.httpMethod || event.requestContext?.http?.method;
  const path = event.path || event.requestContext?.http?.path;

  // Handle CORS Preflight
  if (method === 'OPTIONS') {
    return {
      statusCode: 200,
      headers: corsHeaders,
      body: JSON.stringify({ message: 'OK' }),
    };
  }

  try {
    const body = event.body ? JSON.parse(event.body) : {};

    // =========================================================================
    // 1. MEMBERS API (ADMIN VIEW & REGISTRATION)
    // =========================================================================
    if (path === '/api/members' && method === 'GET') {
      const result = await docClient.send(new ScanCommand({ TableName: MEMBERS_TABLE }));
      return {
        statusCode: 200,
        headers: corsHeaders,
        body: JSON.stringify(result.Items || []),
      };
    }

    if (path === '/api/auth/register' && method === 'POST') {
      const year = new Date().getFullYear();
      const memberId = `SEA-${year}-${Math.floor(1000 + Math.random() * 9000)}`;
      const expiry = new Date();
      expiry.setFullYear(expiry.getFullYear() + 1);

      const newMember = {
        memberId,
        name: body.name,
        email: body.email.toLowerCase().trim(),
        phone: body.phone,
        company: body.company || 'IT Professional',
        designation: body.designation || 'Software Engineer',
        role: 'member',
        tier: body.tier || 'standard',
        joinedDate: new Date().toISOString().split('T')[0],
        validUntil: expiry.toISOString().split('T')[0],
        isVerified: true,
      };

      await docClient.send(
        new PutCommand({
          TableName: MEMBERS_TABLE,
          Item: newMember,
        })
      );

      return {
        statusCode: 201,
        headers: corsHeaders,
        body: JSON.stringify(newMember),
      };
    }

    if (path === '/api/auth/login' && method === 'POST') {
      const email = (body.email || '').trim().toLowerCase();
      const password = body.password || '';

      // Admin verification
      if (email === 'seaorind@gmail.com' && password === 'Sea@2026') {
        return {
          statusCode: 200,
          headers: corsHeaders,
          body: JSON.stringify({
            memberId: 'SEA-ADMIN-001',
            name: 'SEA Secretariat Admin',
            email: 'seaorind@gmail.com',
            role: 'admin',
            tier: 'premium',
            isVerified: true,
          }),
        };
      }

      // Member check in DynamoDB
      const result = await docClient.send(new ScanCommand({ TableName: MEMBERS_TABLE }));
      const found = (result.Items || []).find((u) => u.email === email);
      if (found) {
        return {
          statusCode: 200,
          headers: corsHeaders,
          body: JSON.stringify(found),
        };
      }

      return {
        statusCode: 401,
        headers: corsHeaders,
        body: JSON.stringify({ error: 'Invalid credentials or unregistered member.' }),
      };
    }

    // =========================================================================
    // 2. EVENTS API (ADMIN CREATE & PUBLIC LISTING)
    // =========================================================================
    if (path === '/api/events' && method === 'GET') {
      const result = await docClient.send(new ScanCommand({ TableName: EVENTS_TABLE }));
      return {
        statusCode: 200,
        headers: corsHeaders,
        body: JSON.stringify(result.Items || []),
      };
    }

    if (path === '/api/events' && method === 'POST') {
      const eventItem = {
        id: `evt-${Date.now()}`,
        title: body.title,
        description: body.description,
        category: body.category || 'Community',
        date: body.date,
        time: body.time,
        location: body.location,
        type: body.type || 'free',
        price: body.price || 0,
        premiumDiscountPercent: body.premiumDiscountPercent || 0,
        imageUrl: body.imageUrl,
        organizer: 'SEA Executive Secretariat',
        maxAttendees: body.maxAttendees || 500,
        rsvpCount: 0,
        postedToFacebook: Boolean(body.postedToFacebook),
      };

      await docClient.send(
        new PutCommand({
          TableName: EVENTS_TABLE,
          Item: eventItem,
        })
      );

      return {
        statusCode: 201,
        headers: corsHeaders,
        body: JSON.stringify(eventItem),
      };
    }

    // =========================================================================
    // 3. CAMPAIGNS API
    // =========================================================================
    if (path === '/api/campaigns' && method === 'GET') {
      const result = await docClient.send(new ScanCommand({ TableName: CAMPAIGNS_TABLE }));
      return {
        statusCode: 200,
        headers: corsHeaders,
        body: JSON.stringify(result.Items || []),
      };
    }

    if (path === '/api/campaigns' && method === 'POST') {
      const campaignItem = {
        id: `cmp-${Date.now()}`,
        title: body.title,
        category: body.category,
        summary: body.summary,
        content: body.content || body.summary,
        imageUrl: body.imageUrl,
        signaturesCount: 1,
        goalCount: body.goalCount || 2000,
        status: 'active',
        supporters: ['admin-1'],
      };

      await docClient.send(
        new PutCommand({
          TableName: CAMPAIGNS_TABLE,
          Item: campaignItem,
        })
      );

      return {
        statusCode: 201,
        headers: corsHeaders,
        body: JSON.stringify(campaignItem),
      };
    }

    // =========================================================================
    // 4. NEWS & UPDATES API
    // =========================================================================
    if (path === '/api/news' && method === 'GET') {
      const result = await docClient.send(new ScanCommand({ TableName: NEWS_TABLE }));
      return {
        statusCode: 200,
        headers: corsHeaders,
        body: JSON.stringify(result.Items || []),
      };
    }

    if (path === '/api/news' && method === 'POST') {
      const newsItem = {
        id: `news-${Date.now()}`,
        title: body.title,
        category: body.category,
        summary: body.summary,
        content: body.content,
        imageUrl: body.imageUrl,
        date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        readTime: '3 min read',
        author: 'SEA Editorial Board',
      };

      await docClient.send(
        new PutCommand({
          TableName: NEWS_TABLE,
          Item: newsItem,
        })
      );

      return {
        statusCode: 201,
        headers: corsHeaders,
        body: JSON.stringify(newsItem),
      };
    }

    return {
      statusCode: 404,
      headers: corsHeaders,
      body: JSON.stringify({ error: 'Endpoint not found' }),
    };
  } catch (error) {
    console.error('DynamoDB API Error:', error);
    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({ error: error.message }),
    };
  }
};
