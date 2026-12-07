/** @param pgm {import('node-pg-migrate').MigrationBuilder} */
export const up = (pgm) => {
  const identityId = {
    type: 'integer',
    primaryKey: true,
    sequenceGenerated: { precedence: 'ALWAYS' },
  };

  // Довідник міст (1 місто -> багато кав'ярень)
  pgm.createTable('cities', {
    id: identityId,
    name: { type: 'varchar(120)', notNull: true },
    region: { type: 'varchar(120)' },
    created_at: { type: 'timestamptz', notNull: true, default: pgm.func('now()') },
  });

  // Головна сутність: кав'ярні
  pgm.createTable(
    'cafes',
    {
      id: { type: 'uuid', primaryKey: true, default: pgm.func('gen_random_uuid()') },
      name: { type: 'varchar(200)', notNull: true },
      description: { type: 'text' },
      address: { type: 'varchar(255)', notNull: true },
      city_id: { type: 'integer', notNull: true, references: 'cities', onDelete: 'RESTRICT' },
      rating: { type: 'smallint' },
      average_check: { type: 'numeric(8, 2)' },
      has_seating: { type: 'boolean', notNull: true, default: true },
      website_url: { type: 'text' },
      created_at: { type: 'timestamptz', notNull: true, default: pgm.func('now()') },
      updated_at: { type: 'timestamptz', notNull: true, default: pgm.func('now()') },
    },
    {
      constraints: {
        check: ['rating BETWEEN 1 AND 5'],
      },
    },
  );

  // Користувачі для автентифікації та ролей
  pgm.createTable(
    'users',
    {
      id: identityId,
      email: { type: 'varchar(255)', notNull: true },
      password_hash: { type: 'varchar(255)', notNull: true },
      role: { type: 'varchar(10)', notNull: true, default: 'USER' },
      created_at: { type: 'timestamptz', notNull: true, default: pgm.func('now()') },
    },
    {
      constraints: {
        check: "role IN ('USER', 'ADMIN')",
      },
    },
  );

  // Унікальність назв/пошт без урахування регістру
  pgm.createIndex('cafes', 'lower(name)', { unique: true, name: 'cafes_name_lower_unique' });
  pgm.createIndex('cities', 'lower(name)', { unique: true, name: 'cities_name_lower_unique' });
  pgm.createIndex('users', 'lower(email)', { unique: true, name: 'users_email_lower_unique' });

  // Індекси на зовнішні ключі та фільтрацію/сортування
  pgm.createIndex('cafes', 'city_id');
  pgm.createIndex('cafes', 'rating');

  // Триграмний GIN-індекс для пошуку за частиною назви (ILIKE '%...%')
  pgm.sql('CREATE EXTENSION IF NOT EXISTS pg_trgm');
  pgm.sql('CREATE INDEX cafes_name_trgm_index ON cafes USING gin (name gin_trgm_ops)');

  // Автоматичне оновлення updated_at при UPDATE
  pgm.sql(`
    CREATE FUNCTION set_updated_at() RETURNS trigger AS $$
    BEGIN
      NEW.updated_at = now();
      RETURN NEW;
    END;
    $$ LANGUAGE plpgsql;

    CREATE TRIGGER cafes_set_updated_at
      BEFORE UPDATE ON cafes
      FOR EACH ROW EXECUTE FUNCTION set_updated_at();
  `);
};

export const down = (pgm) => {
  pgm.sql('DROP TRIGGER IF EXISTS cafes_set_updated_at ON cafes');
  pgm.sql('DROP FUNCTION IF EXISTS set_updated_at()');
  pgm.dropTable('users');
  pgm.dropTable('cafes');
  pgm.dropTable('cities');
  pgm.sql('DROP EXTENSION IF EXISTS pg_trgm');
};
