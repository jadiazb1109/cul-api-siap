import { MigrationInterface, QueryRunner } from 'typeorm';
import { sincronizarInventario } from '../sincronizar-inventario';

export class InventarioInicial1746500000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await sincronizarInventario(queryRunner);
  }

  async down(_queryRunner: QueryRunner): Promise<void> {}
}
