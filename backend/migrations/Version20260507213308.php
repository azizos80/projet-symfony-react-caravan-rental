<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20260507213308 extends AbstractMigration
{
    public function getDescription(): string
    {
        return '';
    }

    public function up(Schema $schema): void
    {
        // this up() migration is auto-generated, please modify it to your needs
        $this->addSql('CREATE TABLE caravan (id INT AUTO_INCREMENT NOT NULL, vehicle_type VARCHAR(50) NOT NULL, city VARCHAR(100) NOT NULL, country VARCHAR(20) NOT NULL, status VARCHAR(20) NOT NULL, has_air_conditioning TINYINT NOT NULL, haskitchen TINYINT NOT NULL, hasshower TINYINT NOT NULL, has_toilet TINYINT NOT NULL, has_wifi TINYINT NOT NULL, has_gps TINYINT NOT NULL, has_solar_panel TINYINT NOT NULL, owner_name VARCHAR(100) NOT NULL, owner_phone VARCHAR(20) NOT NULL, latitude NUMERIC(10, 7) DEFAULT NULL, longitude NUMERIC(10, 7) DEFAULT NULL, PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4');
    }

    public function down(Schema $schema): void
    {
        // this down() migration is auto-generated, please modify it to your needs
        $this->addSql('DROP TABLE caravan');
    }
}
