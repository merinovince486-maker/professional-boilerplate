import { MigrationInterface, QueryRunner } from "typeorm";

export class InitialSchema1794633922320 implements MigrationInterface {
    name = 'InitialSchema1794633922320'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TABLE users (
                id INT NOT NULL AUTO_INCREMENT,
                name VARCHAR(100) NOT NULL,
                email VARCHAR(100) NOT NULL,
                password VARCHAR(255) NOT NULL,
                isActive TINYINT NOT NULL DEFAULT 1,
                age INT NULL,
                createdAt DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
                updatedAt DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)
                    ON UPDATE CURRENT_TIMESTAMP(6),

                UNIQUE INDEX IDX_97672ac88f789774dd47f7c8be (email),

                PRIMARY KEY (id)
            ) ENGINE=InnoDB
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
       await queryRunner.query(`
            DROP TABLE users
        `);
    }

}
