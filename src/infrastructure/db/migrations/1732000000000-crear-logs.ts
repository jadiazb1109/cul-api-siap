import { MigrationInterface, QueryRunner } from 'typeorm';

export class CrearLogs1732000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE logs (
        id SERIAL PRIMARY KEY,
        user_id INTEGER,
        method VARCHAR(12) NOT NULL,
        path VARCHAR(255) NOT NULL,
        status_code INTEGER NOT NULL,
        request_body TEXT,
        response_body TEXT,
        error_body TEXT,
        ip_address VARCHAR(64) NOT NULL,
        user_agent VARCHAR(255) NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT fk_logs_usuario FOREIGN KEY (user_id)
          REFERENCES usuarios(id) ON UPDATE CASCADE ON DELETE RESTRICT
      )
    `);
    await queryRunner.query(`CREATE INDEX idx_logs_created_at ON logs(created_at)`);
    await queryRunner.query(`CREATE INDEX idx_logs_user_id ON logs(user_id)`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('logs');
  }
}
