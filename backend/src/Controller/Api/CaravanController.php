<?php

namespace App\Controller\Api;

use App\Entity\Caravan;
use App\Repository\CaravanRepository;
use App\Repository\ReservationRepository;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Annotation\Route;

#[Route('/api/caravans')]
class CaravanController extends AbstractController
{
    private function normalizeVehicleType(?string $type): string
    {
        $map = [
            'van_amenage' => 'Van aménagé',
            'van-amenage' => 'Van aménagé',
            'Van amenage' => 'Van aménagé',
            'Van aménagé' => 'Van aménagé',
            'grand_camping_car' => 'Grand capucine',
            'grand-capucine' => 'Grand capucine',
            'Grand camping-car' => 'Grand capucine',
            'Grand capucine' => 'Grand capucine',
            'caravane_classique' => 'Caravane classique',
            'caravane-classique' => 'Caravane classique',
            'Caravane classique' => 'Caravane classique',
            'cellule_amovible' => 'Cellule amovible',
            'cellule-amovible' => 'Cellule amovible',
            'Cellule amovible' => 'Cellule amovible',
        ];

        return $map[$type ?? ''] ?? ($type ?: 'Caravane classique');
    }

    private function normalizeCountry(?string $country): string
    {
        return [
            'TN' => 'Tunisie',
            'DZ' => 'Algérie',
            'MA' => 'Maroc',
            'Tunisie' => 'Tunisie',
            'Algérie' => 'Algérie',
            'Maroc' => 'Maroc',
        ][$country ?? ''] ?? ($country ?: 'Tunisie');
    }

    private function buildAvailability(Caravan $caravan, ?ReservationRepository $reservationRepository): array
    {
        if (!$reservationRepository || !$caravan->getId()) {
            return ['reservations' => [], 'booked_dates' => []];
        }

        $reservations = $reservationRepository->findByCaravan($caravan->getId());
        $bookedDates = [];
        $reservationRows = [];

        foreach ($reservations as $reservation) {
            $start = \DateTimeImmutable::createFromInterface($reservation->getDateDebut());
            $end = \DateTimeImmutable::createFromInterface($reservation->getDateFin());

            $reservationRows[] = [
                'date_debut' => $start->format('Y-m-d'),
                'date_fin' => $end->format('Y-m-d'),
                'status' => $reservation->getStatut(),
            ];

            for ($day = $start; $day < $end; $day = $day->modify('+1 day')) {
                $bookedDates[$day->format('Y-m-d')] = true;
            }
        }

        return [
            'reservations' => $reservationRows,
            'booked_dates' => array_values(array_keys($bookedDates)),
        ];
    }

    private function transformToFrontend(Caravan $caravan, ?ReservationRepository $reservationRepository = null): array
    {
        $availability = $this->buildAvailability($caravan, $reservationRepository);
        $ownerUser = $caravan->getOwnerUser();
        $images = array_values(array_unique(array_filter($caravan->getImages())));

        if ($caravan->getImageUrl() && !in_array($caravan->getImageUrl(), $images, true)) {
            array_unshift($images, $caravan->getImageUrl());
        }

        return [
            'id' => $caravan->getId(),
            'titre_annonce' => $caravan->getName(),
            'type' => $this->normalizeVehicleType($caravan->getVehicleType()),
            'description' => $caravan->getDescription(),
            'ville' => $caravan->getCity(),
            'pays' => $this->normalizeCountry($caravan->getCountry()),
            'prix_par_jour' => (float)$caravan->getPricePerDay(),
            'photo_principale' => $caravan->getImageUrl(),
            'images' => $images,
            'status' => $caravan->getStatus(),
            'capacite_voyageurs' => $caravan->getCapacity(),
            'caracteristiques' => [
                'climatisation' => $caravan->hasAirConditioning(),
                'cuisine' => $caravan->hasKitchen(),
                'douche' => $caravan->hasShower(),
                'toilettes' => $caravan->hasToilet(),
                'wifi' => $caravan->hasWifi(),
                'gps_integre' => $caravan->hasGPS(),
                'panneau_solaire' => $caravan->hasSolarPanel(),
            ],
            'rating' => $caravan->getAverageRating() ?? 4.7,
            'reviews' => count($caravan->getReviews()),
            'coords' => [
                'lat' => (float)$caravan->getLatitude(),
                'lng' => (float)$caravan->getLongitude(),
            ],
            'proprietaire_id' => $caravan->getOwnerUser() ? $caravan->getOwnerUser()->getId() : null,
            'proprietaire' => [
                'id' => $ownerUser?->getId(),
                'nom' => $caravan->getOwnerName() ?: $ownerUser?->getFullName() ?: 'Mehdi',
                'telephone' => $caravan->getOwnerPhone() ?: $ownerUser?->getPhone() ?: '+216 98 456 789',
            ],
            'reservations' => $availability['reservations'],
            'booked_dates' => $availability['booked_dates'],
        ];
    }

    #[Route('', name: 'api_caravans_list', methods: ['GET'])]
    public function list(Request $request, CaravanRepository $repository): JsonResponse
    {
        $caravans = $repository->findAll();
        $data = array_map([$this, 'transformToFrontend'], $caravans);

        $type = $request->query->get('type');
        if ($type && $type !== 'all') {
            $normalizedType = $this->normalizeVehicleType($type);
            $data = array_values(array_filter($data, fn (array $item) => $item['type'] === $normalizedType));
        }

        return $this->json($data);
    }

    #[Route('/{id}', name: 'api_caravans_show', methods: ['GET'])]
    public function show(Caravan $caravan, ReservationRepository $reservationRepository): JsonResponse
    {
        return $this->json($this->transformToFrontend($caravan, $reservationRepository));
    }
}
