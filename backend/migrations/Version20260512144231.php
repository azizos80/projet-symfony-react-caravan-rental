<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20260512144231 extends AbstractMigration
{
    public function getDescription(): string
    {
        return '';
    }

    public function up(Schema $schema): void
    {
        // this up() migration is auto-generated, please modify it to your needs
        $this->addSql('CREATE TABLE maintenance (id INT AUTO_INCREMENT NOT NULL, date DATE NOT NULL, type VARCHAR(100) NOT NULL, cost NUMERIC(10, 2) NOT NULL, comments LONGTEXT DEFAULT NULL, status VARCHAR(20) NOT NULL, caravan_id INT NOT NULL, INDEX IDX_2F84F8E96A26BF6D (caravan_id), PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4');
        $this->addSql('ALTER TABLE maintenance ADD CONSTRAINT FK_2F84F8E96A26BF6D FOREIGN KEY (caravan_id) REFERENCES caravan (id)');
        $this->addSql('ALTER TABLE caravan ADD owner_user_id INT DEFAULT NULL');
        $this->addSql('ALTER TABLE caravan ADD CONSTRAINT FK_6282746B2B18554A FOREIGN KEY (owner_user_id) REFERENCES `user` (id)');
        $this->addSql('CREATE INDEX IDX_6282746B2B18554A ON caravan (owner_user_id)');
        $this->addSql('ALTER TABLE user ADD first_name VARCHAR(100) DEFAULT NULL, ADD last_name VARCHAR(100) DEFAULT NULL, ADD phone VARCHAR(20) DEFAULT NULL, ADD avatar_url VARCHAR(255) DEFAULT NULL, ADD created_at DATETIME DEFAULT NULL, ADD updated_at DATETIME DEFAULT NULL, ADD last_login_at DATETIME DEFAULT NULL, ADD is_verified TINYINT DEFAULT NULL, ADD is_active TINYINT DEFAULT NULL');
    }

    public function down(Schema $schema): void
    {
        // this down() migration is auto-generated, please modify it to your needs
        $this->addSql('ALTER TABLE maintenance DROP FOREIGN KEY FK_2F84F8E96A26BF6D');
        $this->addSql('DROP TABLE maintenance');
        $this->addSql('ALTER TABLE caravan DROP FOREIGN KEY FK_6282746B2B18554A');
        $this->addSql('DROP INDEX IDX_6282746B2B18554A ON caravan');
        $this->addSql('ALTER TABLE caravan DROP owner_user_id');
        $this->addSql('ALTER TABLE `user` DROP first_name, DROP last_name, DROP phone, DROP avatar_url, DROP created_at, DROP updated_at, DROP last_login_at, DROP is_verified, DROP is_active');
    }
}
