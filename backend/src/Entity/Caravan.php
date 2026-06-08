<?php

namespace App\Entity;

use App\Repository\CaravanRepository;
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Serializer\Annotation\Groups;

#[ORM\Entity(repositoryClass: CaravanRepository::class)]
class Caravan
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    #[Groups(['caravan:read'])]
    private ?int $id = null;

    // --- Champs de Base ---
    #[ORM\Column(length: 100)]
    #[Groups(['caravan:read'])]
    private ?string $name = null;

    #[ORM\Column(type: 'text')]
    #[Groups(['caravan:read'])]
    private ?string $description = null;

    #[ORM\Column(length: 50)]
    #[Groups(['caravan:read'])]
    private ?string $vehicleType = null;

    #[ORM\Column(length: 100)]
    #[Groups(['caravan:read'])]
    private ?string $city = null;

    #[ORM\Column(length: 2)]
    #[Groups(['caravan:read'])]
    private ?string $country = null;

    #[ORM\Column(type: Types::DECIMAL, precision: 10, scale: 2)]
    #[Groups(['caravan:read'])]
    private ?string $pricePerDay = null;

    #[ORM\Column(length: 255)]
    #[Groups(['caravan:read'])]
    private ?string $imageUrl = null;

    #[ORM\Column(type: Types::JSON, nullable: true)]
    #[Groups(['caravan:read'])]
    private array $images = [];

    #[ORM\Column]
    #[Groups(['caravan:read'])]
    private ?int $capacity = null;

    #[ORM\Column(length: 20)]
    #[Groups(['caravan:read'])]
    private ?string $status = null;

    // --- Équipements ---
    #[ORM\Column]
    #[Groups(['caravan:read'])]
    private ?bool $hasAirConditioning = false;

    #[ORM\Column]
    #[Groups(['caravan:read'])]
    private ?bool $hasKitchen = false;

    #[ORM\Column]
    #[Groups(['caravan:read'])]
    private ?bool $hasShower = false;

    #[ORM\Column]
    #[Groups(['caravan:read'])]
    private ?bool $hasToilet = false;

    #[ORM\Column]
    #[Groups(['caravan:read'])]
    private ?bool $hasWifi = false;

    #[ORM\Column]
    #[Groups(['caravan:read'])]
    private ?bool $hasGPS = false;

    #[ORM\Column]
    #[Groups(['caravan:read'])]
    private ?bool $hasSolarPanel = false;

    // --- Propriétaire ---
    #[ORM\Column(length: 100)]
    #[Groups(['caravan:read'])]
    private ?string $ownerName = null;

    #[ORM\Column(length: 20)]
    #[Groups(['caravan:read'])]
    private ?string $ownerPhone = null;

    #[ORM\ManyToOne(targetEntity: User::class)]
    #[ORM\JoinColumn(nullable: true)]
    #[Groups(['caravan:read'])]
    private ?User $ownerUser = null;

    // --- Localisation GPS ---
    #[ORM\Column(type: Types::DECIMAL, precision: 10, scale: 7, nullable: true)]
    #[Groups(['caravan:read'])]
    private ?string $latitude = null;

    #[ORM\Column(type: Types::DECIMAL, precision: 10, scale: 7, nullable: true)]
    #[Groups(['caravan:read'])]
    private ?string $longitude = null;

    // --- Relations ---
    #[ORM\OneToMany(mappedBy: 'caravan', targetEntity: Review::class, cascade: ['persist', 'remove'])]
    #[Groups(['caravan:read'])]
    private Collection $reviews;

    #[ORM\Column(nullable: true)]
    #[Groups(['caravan:read'])]
    private ?float $averageRating = null;

    public function __construct()
    {
        $this->reviews = new ArrayCollection();
        $this->images = [];
    }

    // ========== GETTERS & SETTERS ==========

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getName(): ?string
    {
        return $this->name;
    }

    public function setName(string $name): static
    {
        $this->name = $name;
        return $this;
    }

    public function getDescription(): ?string
    {
        return $this->description;
    }

    public function setDescription(string $description): static
    {
        $this->description = $description;
        return $this;
    }

    public function getVehicleType(): ?string
    {
        return $this->vehicleType;
    }

    public function setVehicleType(string $vehicleType): static
    {
        $this->vehicleType = $vehicleType;
        return $this;
    }

    public function getCity(): ?string
    {
        return $this->city;
    }

    public function setCity(string $city): static
    {
        $this->city = $city;
        return $this;
    }

    public function getCountry(): ?string
    {
        return $this->country;
    }

    public function setCountry(string $country): static
    {
        $this->country = $country;
        return $this;
    }

    public function getPricePerDay(): ?string
    {
        return $this->pricePerDay;
    }

    public function setPricePerDay(string $pricePerDay): static
    {
        $this->pricePerDay = $pricePerDay;
        return $this;
    }

    public function getImageUrl(): ?string
    {
        return $this->imageUrl;
    }

    public function setImageUrl(string $imageUrl): static
    {
        $this->imageUrl = $imageUrl;
        return $this;
    }

    public function getImages(): array
    {
        return $this->images;
    }

    public function setImages(array $images): static
    {
        $this->images = $images;
        return $this;
    }

    public function addImage(string $image): static
    {
        if (!in_array($image, $this->images)) {
            $this->images[] = $image;
        }
        return $this;
    }

    public function removeImage(string $image): static
    {
        $key = array_search($image, $this->images);
        if ($key !== false) {
            unset($this->images[$key]);
            $this->images = array_values($this->images);
        }
        return $this;
    }

    public function getCapacity(): ?int
    {
        return $this->capacity;
    }

    public function setCapacity(int $capacity): static
    {
        $this->capacity = $capacity;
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

    public function hasAirConditioning(): ?bool
    {
        return $this->hasAirConditioning;
    }

    public function setHasAirConditioning(bool $hasAirConditioning): static
    {
        $this->hasAirConditioning = $hasAirConditioning;
        return $this;
    }

    public function hasKitchen(): ?bool
    {
        return $this->hasKitchen;
    }

    public function setHasKitchen(bool $hasKitchen): static
    {
        $this->hasKitchen = $hasKitchen;
        return $this;
    }

    public function hasShower(): ?bool
    {
        return $this->hasShower;
    }

    public function setHasShower(bool $hasShower): static
    {
        $this->hasShower = $hasShower;
        return $this;
    }

    public function hasToilet(): ?bool
    {
        return $this->hasToilet;
    }

    public function setHasToilet(bool $hasToilet): static
    {
        $this->hasToilet = $hasToilet;
        return $this;
    }

    public function hasWifi(): ?bool
    {
        return $this->hasWifi;
    }

    public function setHasWifi(bool $hasWifi): static
    {
        $this->hasWifi = $hasWifi;
        return $this;
    }

    public function hasGPS(): ?bool
    {
        return $this->hasGPS;
    }

    public function setHasGPS(bool $hasGPS): static
    {
        $this->hasGPS = $hasGPS;
        return $this;
    }

    public function hasSolarPanel(): ?bool
    {
        return $this->hasSolarPanel;
    }

    public function setHasSolarPanel(bool $hasSolarPanel): static
    {
        $this->hasSolarPanel = $hasSolarPanel;
        return $this;
    }

    public function getOwnerName(): ?string
    {
        return $this->ownerName;
    }

    public function setOwnerName(string $ownerName): static
    {
        $this->ownerName = $ownerName;
        return $this;
    }

    public function getOwnerPhone(): ?string
    {
        return $this->ownerPhone;
    }

    public function setOwnerPhone(string $ownerPhone): static
    {
        $this->ownerPhone = $ownerPhone;
        return $this;
    }

    public function getLatitude(): ?string
    {
        return $this->latitude;
    }

    public function setLatitude(?string $latitude): static
    {
        $this->latitude = $latitude;
        return $this;
    }

    public function getLongitude(): ?string
    {
        return $this->longitude;
    }

    public function setLongitude(?string $longitude): static
    {
        $this->longitude = $longitude;
        return $this;
    }

    public function getReviews(): Collection
    {
        return $this->reviews;
    }

    public function addReview(Review $review): static
    {
        if (!$this->reviews->contains($review)) {
            $this->reviews->add($review);
            $review->setCaravan($this);
        }
        return $this;
    }

    public function removeReview(Review $review): static
    {
        if ($this->reviews->removeElement($review)) {
            if ($review->getCaravan() === $this) {
                $review->setCaravan(null);
            }
        }
        return $this;
    }

    public function getAverageRating(): ?float
    {
        return $this->averageRating;
    }

    public function setAverageRating(?float $averageRating): static
    {
        $this->averageRating = $averageRating;
        return $this;
    }

    public function getOwnerUser(): ?User
    {
        return $this->ownerUser;
    }

    public function setOwnerUser(?User $ownerUser): static
    {
        $this->ownerUser = $ownerUser;
        return $this;
    }
}