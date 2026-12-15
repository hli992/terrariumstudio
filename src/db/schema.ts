import { boolean, integer, jsonb, pgTable, text, timestamp } from 'drizzle-orm/pg-core'
import type { TerrariumProject } from '@/types/terrarium'

/** Cloud-backed terrarium documents. `data` holds the serializable studio project body. */
export const terrariums = pgTable('terrariums', {
  id: text('id').primaryKey(),
  ownerId: text('owner_id').notNull(),
  name: text('name').notNull(),
  containerId: text('container_id').notNull(),
  isPublic: boolean('is_public').notNull().default(false),
  thumbnailUrl: text('thumbnail_url'),
  schemaVersion: integer('schema_version').notNull().default(1),
  data: jsonb('data').$type<Omit<TerrariumProject, 'id' | 'name' | 'containerId' | 'schemaVersion' | 'updatedAt'>>().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull().defaultNow(),
})

export type TerrariumRow = typeof terrariums.$inferSelect
