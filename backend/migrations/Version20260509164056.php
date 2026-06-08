<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20260509164056 extends AbstractMigration
{
    public function getDescription(): string
    {
        return '';
    }

    public function up(Schema $schema): void
    {
        // this up() migration is auto-generated, please modify it to your needs
        $this->addSql('ALTER TABLE caravan ADD name VARCHAR(100) NOT NULL, ADD description LONGTEXT NOT NULL, ADD price_per_day NUMERIC(10, 2) NOT NULL, ADD image_url VARCHAR(255) NOT NULL, ADD capacity INT NOT NULL, ADD has_kitchen TINYINT NOT NULL, ADD has_shower TINYINT NOT NULL, ADD average_rating DOUBLE PRECISION DEFAULT NULL, DROP haskitchen, DROP hasshower, CHANGE country country VARCHAR(2) NOT NULL');
    }

    public function down(Schema $schema): void
    {
        // this down() migration is auto-generated, please modify it to your needs
        $this->addSql('ALTER TABLE caravan ADD haskitchen TINYINT NOT NULL, ADD hasshower TINYINT NOT NULL, DROP name, DROP description, DROP price_per_day, DROP image_url, DROP capacity, DROP has_kitchen, DROP has_shower, DROP average_rating, CHANGE country country VARCHAR(20) NOT NULL');
    }
}
