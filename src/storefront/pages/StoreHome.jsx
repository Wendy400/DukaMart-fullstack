
import { Link } from 'react-router-dom';

const benefits = [
  {
    icon: '🛍️',
    title: 'Wide Selection',
    description: 'Top quality products',
    style: 'bg-blue-50 border-blue-100',
  },
  {
    icon: '🏷️',
    title: 'Great Prices',
    description: 'Best deals always',
    style: 'bg-green-50 border-green-100',
  },
  {
    icon: '🚚',
    title: 'Fast Delivery',
    description: 'Across Kenya',
    style: 'bg-orange-50 border-orange-100',
  },
  {
    icon: '🎧',
    title: '24/7 Support',
    description: "We're here to help",
    style: 'bg-purple-50 border-purple-100',
  },
];

const categories = [
  {
    name: 'Home & Kitchen',
    icon: '🏠',
    description: 'Everyday essentials for a home you love.',
    style: 'from-amber-50 to-orange-100 border-orange-200',
  },
  {
    name: 'Electronics',
    icon: '🎧',
    description: 'Smart tech and gadgets for daily life.',
    style: 'from-sky-50 to-blue-100 border-blue-200',
  },
  {
    name: 'Bags',
    icon: '👜',
    description: 'Carry your day with style and ease.',
    style: 'from-violet-50 to-purple-100 border-purple-200',
  },
  {
    name: 'Footwear',
    icon: '👟',
    description: 'Find the right pair for every occasion.',
    style: 'from-emerald-50 to-green-100 border-green-200',
  },
];

export default function StoreHome() {
  return (
    <div className="flex flex-col gap-7">

      {/* Welcome banner */}
      <section className="relative flex min-h-[265px] items-center justify-between overflow-hidden rounded-2xl bg-gradient-to-r from-[#101b35] to-[#102c59] p-8 md:p-10 text-white">

        {/* Hero content */}
        <div className="relative z-10 max-w-2xl">

          <p className="text-sm font-bold tracking-[3px] text-blue-300">
            WELCOME TO DUKAMART
          </p>

          <h1 className="my-4 text-3xl font-extrabold md:text-5xl">
            Welcome to <span className="text-blue-400">DukaMart</span>
          </h1>

          <p className="mb-7 text-base text-blue-100 md:text-lg">
            Shop quality products at great prices,
            anytime, anywhere.
          </p>

          <Link
            to="/store/shop"
            className="inline-block rounded-lg bg-blue-600 px-6 py-4 font-semibold text-white transition duration-200 hover:-translate-y-1 hover:bg-blue-700"
          >
            🛒 Start Shopping →
          </Link>

        </div>

        {/* Shopping illustration */}
        <div className="relative mr-8 hidden text-8xl md:block">
          🛒
          <span className="absolute -right-8 -top-8 text-5xl">
            🛍️
          </span>
        </div>

      </section>

      {/* Shopping benefits */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        {benefits.map((benefit) => (
          <div
            key={benefit.title}
            className={`flex min-h-24 items-center gap-4 rounded-xl border p-5 ${benefit.style}`}
          >
            <span className="text-3xl">
              {benefit.icon}
            </span>

            <div>
              <h3 className="mb-1 font-bold text-slate-800">
                {benefit.title}
              </h3>

              <p className="text-sm text-slate-500">
                {benefit.description}
              </p>
            </div>
          </div>

        ))}

      </section>

      <section className="mt-2 space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="mb-2 text-2xl font-extrabold text-slate-800">
              Our Products
            </h2>
            <p className="text-sm text-slate-500">
              Explore our collection of quality products.
            </p>
          </div>
          <Link
            to="/store/shop"
            className="font-semibold text-blue-700 transition hover:text-blue-900"
          >
            Browse all products <span aria-hidden="true">→</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {categories.map((category) => (
            <Link
              key={category.name}
              to={`/store/shop?category=${encodeURIComponent(category.name)}`}
              className={`group flex min-h-52 flex-col rounded-2xl border bg-gradient-to-br p-5 transition duration-200 hover:-translate-y-1 hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${category.style}`}
            >
              <span className="mb-5 text-4xl" aria-hidden="true">
                {category.icon}
              </span>
              <h3 className="text-lg font-bold text-slate-900">
                {category.name}
              </h3>
              <p className="mt-2 flex-1 text-sm text-slate-600">
                {category.description}
              </p>
              <span className="mt-4 font-semibold text-slate-800 transition group-hover:text-blue-700">
                Explore category <span aria-hidden="true">→</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

    </div>
  );
}
