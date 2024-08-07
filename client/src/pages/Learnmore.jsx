import React from 'react';

const features = [
  { name: 'Vision', description: 'A world where everyone has access to resources when they need them.' },
  { name: 'Belief', description: 'The power of community and the positive impact of sharing.' },
  { name: 'Service', description: 'A wide range of rental products for all needs.' },
  { name: 'Team', description: 'Committed to learning and leading the rental industry.' },
  { name: 'Origin', description: 'Singapore' },
  { name: 'Established', description: '2019' },
];

export default function LearnMore() {
  return (
    <div className="bg-white">
      <div className="mx-auto grid max-w-2xl grid-cols-1 items-center gap-x-8 gap-y-16 px-4 py-24 sm:px-6 sm:py-32 lg:max-w-7xl lg:grid-cols-2 lg:px-8">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-green-700 sm:text-4xl">Rentral</h2>
          <p className="mt-4 text-gray-500">
            Rentral is a community rental platform designed for your daily rentals. We aim to be your go-to community rental platform for hassle-free sharing. With Rentral, say goodbye to clutter and hello to convenience.
          </p>

          <h2 className="text-3xl font-bold tracking-tight text-green-600 sm:text-4xl mt-12">Our Sustainability Goals</h2>
          <p className="mt-4 text-gray-500">
            Reduce Waste by Promoting Reuse: Encourage users to rent items instead of buying new ones, thereby reducing the number of items that end up in landfills.
          </p>
          <p className="mt-4 text-gray-500">
            Carbon Footprint Reduction: Implement eco-friendly delivery options and local pickup points to minimize transportation-related carbon emissions.
          </p>
          <p className="mt-4 text-gray-500">
            Energy-efficient Operations: Utilize green hosting services and optimize the website for energy efficiency, reducing the overall energy consumption of our digital operations.
          </p>

          <dl className="mt-16 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 sm:gap-y-16 lg:gap-x-8">
            {features.map((feature) => (
              <div key={feature.name} className="border-t border-gray-200 pt-4">
                <dt className="font-medium text-gray-900">{feature.name}</dt>
                <dd className="mt-2 text-sm text-gray-500">{feature.description}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-8">
            <button
              className="bg-green-700 text-white py-2 px-4 rounded hover:bg-green-800"
              onClick={() => window.location.href = '/'}
            >
              Get Started
            </button>
          </div>
        </div>
        <div className="grid grid-cols-2 grid-rows-2 gap-4 sm:gap-6 lg:gap-8">
          <img
            alt="Rental item 1"
            src="https://i.pinimg.com/564x/2b/36/ee/2b36ee0a24e3e201bdc05177f30956bc.jpg"
            className="rounded-lg bg-gray-100"
          />
          <img
            alt="Rental item 2"
            src="https://i.pinimg.com/736x/bc/34/92/bc349209eccf8dc96d70e76c9bdbb1e3.jpg"
            className="rounded-lg bg-gray-100"
          />
          <img
            alt="Rental item 3"
            src="https://i.pinimg.com/564x/03/e3/71/03e3711014e0f94d2f8dbb1a355741bb.jpg"
            className="rounded-lg bg-gray-100"
          />
          <img
            alt="Rental item 4"
            src="https://i.pinimg.com/564x/d9/e5/c8/d9e5c851e6f24d5060836027f2bb572a.jpg"
            className="rounded-lg bg-gray-100"
          />
        </div>
      </div>
    </div>
  );
}
