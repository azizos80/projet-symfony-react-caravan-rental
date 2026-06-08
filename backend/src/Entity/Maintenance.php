<?php

namespace App\Entity;

use App\Repository\MaintenanceRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Serializer\Annotation\Groups;

#[ORM\Entity(repositoryClass: MaintenanceRepository::class)]
class Maintenance
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    #[Groups(['maintenance:read'])]
    private ?int $id = null;

    #[ORM\ManyToOne]
    #[ORM\JoinColumn(nullable: false)]
    #[Groups(['maintenance:read'])]
    private ?Caravan $caravan = null;

    #[ORM\Column(type: Types::DATE_IMMUTABLE)]
    #[Groups(['maintenance:read'])]
    private ?\DateTimeImmutable $date = null;

    #[ORM\Column(length: 100)]
    #[Groups(['maintenance:read'])]
    private ?string $type = null;

    #[ORM\Column(type: Types::DECIMAL, precision: 10, scale: 2)]
    #[Groups(['maintenance:read'])]
    private ?string $cost = null;

    #[ORM\Column(type: Types::TEXT, nullable: true)]
    #[Groups(['maintenance:read'])]
    private ?string $comments = null;

    #[ORM\Column(length: 20)]
    #[Groups(['maintenance:read'])]
    private ?string $status = 'termine'; // termine, en_cours, planifie

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getCaravan(): ?Caravan
    {
        return $this->caravan;
    }

    public function setCaravan(?Caravan $caravan): static
    {
        $this->caravan = $caravan;
        return $this;
    }

    public function getDate(): ?\DateTimeImmutable
    {
        return $this->date;
    }

    public function setDate(\DateTimeImmutable $date): static
    {
        $this->date = $date;
        return $this;
    }

    public function getType(): ?string
    {
        return $this->type;
    }

    public function setType(string $type): static
    {
        $this->type = $type;
        return $this;
    }

    public function getCost(): ?string
    {
        return $this->cost;
    }

    public function setCost(string $cost): static
    {
        $this->cost = $cost;
        return $this;
    }

    public function getComments(): ?string
    {
        return $this->comments;
    }

    public function setComments(?string $comments): static
    {
        $this->comments = $comments;
        return $this;
    }

    public function getStatus(): ?string
    {
        return $this->status;
    }

    public function setStatus(string $status): static
    {
        $this->status = $status;
        return $this;
    }
}
