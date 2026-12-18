import { MigrationInterface, QueryRunner } from 'typeorm';
import { crearCorreoBienvenida, crearCorreoRestablecimiento } from '../../mail/bienvenida.template';

export class NotificacionesUsuarios1808000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    const argumentos: [string, string, string, string] = ['{{nombre}}', '{{usuario}}', '{{clave}}', '{{enlace}}'];
    const iniciales = [
      ['usuario_creado', 'USUARIO CREADO', crearCorreoBienvenida(...argumentos).html],
      ['usuario_clave_restablecida', 'CONTRASEÑA RESTABLECIDA', crearCorreoRestablecimiento(...argumentos).html],
    ];
    for (const [codigo, descripcion, plantilla] of iniciales) {
      await queryRunner.query(
        'INSERT INTO notificaciones (pagina_id, codigo, descripcion, plantilla) VALUES (1, $1, $2, $3)',
        [codigo, descripcion, plantilla],
      );
    }
  }

  async down(): Promise<void> {
    throw new Error('Esta migración no se puede revertir automáticamente sin perder la configuración de notificaciones.');
  }
}
