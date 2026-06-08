<?php

namespace App\Entity;

use App\Repository\ReviewRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Serializer\Annotation\Groups;

#[ORM\Entity(repositoryClass: ReviewRepository::class)]
class Review
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    #[Groups(['caravan:read', 'review:read'])]
    private ?int $id = null;

    #[ORM\Column(length: 100)]
    #[Groups(['caravan:read', 'review:read'])]
    private ?string $authorName = null;

    #[ORM\Column]
    #[Groups(['caravan:read', 'review:read'])]
    private ?int $rating = null; // Note de 1 à 5

    #[ORM\Column(type: 'text', nullable: true)]
    #[Groups(['caravan:read', 'review:read'])]
    private ?string $comment = null;

    #[ORM\Column]
    #[Groups(['caravan:read', 'review:read'])]
    private ?\DateTimeImmutable $createdAt = null;

    #[ORM\ManyToOne(inversedBy: 'reviews')]
    #[ORM\JoinColumn(nullable: false)]
    private ?Caravan $caravan = null;

    public function __construct()
    {
        $this->createdAt = new \DateTimeImmutable();
    }

    public function getId(): ?int { return $this->id; }

    public function getAuthorName(): ?string { return $this->authorName; }
    public function setAuthorName(string $authorName): static { 
        $this->authorName = $authorName; 
        return $this; 
    }

    public function getRating(): ?int { return $this->rating; }
    public function setRating(int $rating): static { 
        if ($rating < 1 || $rating > 5) {
            throw new \InvalidArgumentException('La note doit être entre 1 et 5');
        }
        $this->rating = $rating; 
        return $this; 
    }

    public function getComment(): ?string { return $this->comment; }
    public function setComment(?string $comment): static { 
        $this->comment = $comment; 
        return $this; 
    }

    public function getCreatedAt(): ?\DateTimeImmutable { return $this->createdAt; }

    public function getCaravan(): ?Caravan { return $this->caravan; }
    public function setCaravan(?Caravan $caravan): static { 
        $this->caravan = $caravan; 
        return $this; 
    }

    public function setCreatedAt(\DateTimeImmutable $createdAt): static
    {
        $this->createdAt = $createdAt;

        return $this;
    }
}