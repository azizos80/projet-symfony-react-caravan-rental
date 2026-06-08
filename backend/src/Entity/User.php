<?php

namespace App\Entity;

use App\Repository\UserRepository;
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Security\Core\User\PasswordAuthenticatedUserInterface;
use Symfony\Component\Security\Core\User\UserInterface;
use Symfony\Component\Serializer\Annotation\Groups;

#[ORM\Entity(repositoryClass: UserRepository::class)]
#[ORM\Table(name: '`user`')]
#[ORM\UniqueConstraint(name: 'UNIQ_IDENTIFIER_EMAIL', fields: ['email'])]
class User implements UserInterface, PasswordAuthenticatedUserInterface
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    #[Groups(['user:read', 'reservation:read'])]
    private ?int $id = null;

    #[ORM\Column(length: 180)]
    #[Groups(['user:read', 'reservation:read'])]
    private ?string $email = null;

    /**
     * @var list<string> The user roles (for Symfony Security)
     */
    #[ORM\Column]
    private array $roles = [];

    /**
     * @var string The hashed password
     */
    #[ORM\Column]
    private ?string $password = null;

    // ========================================
    // 📋 CHAMPS PERSONNELS (Profil utilisateur)
    // ========================================
    
    #[ORM\Column(length: 100, nullable: true)]
    #[Groups(['user:read', 'reservation:read'])]
    private ?string $firstName = null;

    #[ORM\Column(length: 100, nullable: true)]
    #[Groups(['user:read'])]
    private ?string $lastName = null;

    #[ORM\Column(length: 20, nullable: true)]
    #[Groups(['user:read', 'reservation:read'])]
    private ?string $phone = null;

    #[ORM\Column(length: 255, nullable: true)]
    #[Groups(['user:read'])]
    private ?string $avatarUrl = null;

    #[ORM\Column(nullable: true)]
    #[Groups(['user:read'])]
    private ?\DateTimeImmutable $createdAt = null;

    #[ORM\Column(nullable: true)]
    #[Groups(['user:read'])]
    private ?\DateTimeImmutable $updatedAt = null;

    #[ORM\Column(nullable: true)]
    #[Groups(['user:read'])]
    private ?\DateTimeImmutable $lastLoginAt = null;

    #[ORM\Column(nullable: true)]
    private ?bool $isVerified = false;

    #[ORM\Column(nullable: true)]
    private ?bool $isActive = true;

    // ========================================
    // 🔐 GESTION DES RÔLES
    // ========================================
    
    // Rôle principal simplifié (ROLE_ADMIN, ROLE_CLIENT, ROLE_OWNER)
    #[ORM\Column(length: 50, nullable: true)]
    #[Groups(['user:read'])]
    private ?string $role = 'ROLE_CLIENT';

    // ========================================
    // 🔗 RELATIONS
    // ========================================
    
    #[ORM\OneToMany(mappedBy: 'client', targetEntity: Reservation::class, cascade: ['persist', 'remove'])]
    #[Groups(['user:read'])]
    private Collection $reservations;

    public function __construct()
    {
        $this->roles = ['ROLE_USER'];
        $this->createdAt = new \DateTimeImmutable();
        $this->reservations = new ArrayCollection();
    }

    // ========================================
    // 📦 GETTERS & SETTERS DE BASE
    // ========================================

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getEmail(): ?string
    {
        return $this->email;
    }

    public function setEmail(string $email): static
    {
        $this->email = $email;
        return $this;
    }

    public function getUserIdentifier(): string
    {
        return (string) $this->email;
    }

    public function getRoles(): array
    {
        $roles = $this->roles;
        
        // Si un rôle spécifique est défini, on l'ajoute
        if ($this->role && !in_array($this->role, $roles)) {
            $roles[] = $this->role;
        }
        
        // Garantie d'avoir au moins ROLE_USER
        if (!in_array('ROLE_USER', $roles)) {
            $roles[] = 'ROLE_USER';
        }

        return array_unique($roles);
    }

    public function setRoles(array $roles): static
    {
        $this->roles = $roles;
        return $this;
    }

    public function getPassword(): ?string
    {
        return $this->password;
    }

    public function setPassword(string $password): static
    {
        $this->password = $password;
        return $this;
    }

    // ========================================
    // 👤 CHAMPS PERSONNELS - GETTERS/SETTERS
    // ========================================

    public function getFirstName(): ?string
    {
        return $this->firstName;
    }

    public function setFirstName(?string $firstName): static
    {
        $this->firstName = $firstName;
        return $this;
    }

    public function getLastName(): ?string
    {
        return $this->lastName;
    }

    public function setLastName(?string $lastName): static
    {
        $this->lastName = $lastName;
        return $this;
    }

    public function getFullName(): ?string
    {
        if ($this->firstName && $this->lastName) {
            return $this->firstName . ' ' . $this->lastName;
        }
        return $this->firstName ?: $this->lastName ?: $this->email;
    }

    public function getPhone(): ?string
    {
        return $this->phone;
    }

    public function setPhone(?string $phone): static
    {
        $this->phone = $phone;
        return $this;
    }

    public function getAvatarUrl(): ?string
    {
        return $this->avatarUrl;
    }

    public function setAvatarUrl(?string $avatarUrl): static
    {
        $this->avatarUrl = $avatarUrl;
        return $this;
    }

    public function getAvatarInitials(): string
    {
        if ($this->firstName || $this->lastName) {
            return strtoupper(substr($this->firstName ?? '', 0, 1) . substr($this->lastName ?? '', 0, 1));
        }
        return strtoupper(substr($this->email ?? 'U', 0, 1));
    }

    public function getCreatedAt(): ?\DateTimeImmutable
    {
        return $this->createdAt;
    }

    public function setCreatedAt(?\DateTimeImmutable $createdAt): static
    {
        $this->createdAt = $createdAt;
        return $this;
    }

    public function getUpdatedAt(): ?\DateTimeImmutable
    {
        return $this->updatedAt;
    }

    public function setUpdatedAt(?\DateTimeImmutable $updatedAt): static
    {
        $this->updatedAt = $updatedAt;
        return $this;
    }

    #[ORM\PreUpdate]
    public function updateTimestamps(): void
    {
        $this->updatedAt = new \DateTimeImmutable();
    }

    public function getLastLoginAt(): ?\DateTimeImmutable
    {
        return $this->lastLoginAt;
    }

    public function setLastLoginAt(?\DateTimeImmutable $lastLoginAt): static
    {
        $this->lastLoginAt = $lastLoginAt;
        return $this;
    }

    public function isVerified(): ?bool
    {
        return $this->isVerified;
    }

    public function setIsVerified(?bool $isVerified): static
    {
        $this->isVerified = $isVerified;
        return $this;
    }

    public function isActive(): ?bool
    {
        return $this->isActive;
    }

    public function setIsActive(?bool $isActive): static
    {
        $this->isActive = $isActive;
        return $this;
    }

    // ========================================
    // 🔐 GESTION DU RÔLE PRINCIPAL
    // ========================================

    public function getRole(): ?string
    {
        return $this->role;
    }

    public function setRole(?string $role): static
    {
        // Normalisation du rôle
        if ($role && !str_starts_with($role, 'ROLE_')) {
            $role = 'ROLE_' . strtoupper($role);
        }
        $this->role = $role;
        return $this;
    }

    public function isAdmin(): bool
    {
        return in_array('ROLE_ADMIN', $this->getRoles());
    }

    public function isClient(): bool
    {
        return in_array('ROLE_CLIENT', $this->getRoles());
    }

    public function isProprietaire(): bool
    {
        return in_array('ROLE_PROPRIETAIRE', $this->getRoles());
    }

    public function isOwner(): bool
    {
        return $this->isProprietaire();
    }

    // ========================================
    // 🔗 RELATIONS
    // ========================================

    /**
     * @return Collection<int, Reservation>
     */
    public function getReservations(): Collection
    {
        return $this->reservations;
    }

    public function addReservation(Reservation $reservation): static
    {
        if (!$this->reservations->contains($reservation)) {
            $this->reservations->add($reservation);
            $reservation->setClient($this);
        }
        return $this;
    }

    public function removeReservation(Reservation $reservation): static
    {
        if ($this->reservations->removeElement($reservation)) {
            if ($reservation->getClient() === $this) {
                $reservation->setClient(null);
            }
        }
        return $this;
    }

    // ========================================
    // 🔐 SÉCURITÉ SYMFONY
    // ========================================

    /**
     * @see UserInterface
     * Hash the password for serialization to avoid storing it in the session
     */
    public function __serialize(): array
    {
        $data = (array) $this;
        // Hash du mot de passe pour la sérialisation (sécurité)
        if (isset($data["\0".self::class."\0password"])) {
            $data["\0".self::class."\0password"] = hash('crc32c', $this->password ?? '');
        }
        return $data;
    }

    /**
     * @deprecated since Symfony 7.3, to be removed in Symfony 8
     */
    #[\Deprecated]
    public function eraseCredentials(): void
    {
        // Rien à effacer car le password est déjà hashé
    }

    // ========================================
    // 🎨 MÉTHODES UTILITAIRES
    // ========================================

    public function __toString(): string
    {
        return $this->getFullName() ?: $this->email ?: 'Utilisateur #' . $this->id;
    }
}